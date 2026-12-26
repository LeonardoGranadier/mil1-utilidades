import { compareVersions, isPrerelease, parseLibraryList, parseNames, parseVersionDetails, parseVersions } from './libraries';
import { parseVulnerabilities, safeVersion } from './npmPackage';
import { parsePythonName, parsePythonRelease } from './pythonPackage';

const names = (text: string, ecosystem: Parameters<typeof parseLibraryList>[1]) =>
  parseLibraryList(text, ecosystem)?.libraries.map(({ name, version }) => `${name} ${version}`);

describe('versions', () => {
  it('compares by number, with test versions first', () => {
    const sorted = ['2.10.0', '2.9.1', '3.0.0-beta3', '3.0.0', '2.9', '3.0.0-beta10', '5.3.20.RELEASE'].sort(compareVersions);
    expect(sorted).toEqual(['2.9', '2.9.1', '2.10.0', '3.0.0-beta3', '3.0.0-beta10', '3.0.0', '5.3.20.RELEASE']);
    expect(isPrerelease('4.0a1')).toBe(true);
    expect(isPrerelease('32.1.3-jre')).toBe(false);
    expect(isPrerelease('5.3.20.RELEASE')).toBe(false);
  });

  it('does not take a beta as the current version', () => {
    const versions = [
      { versionKey: { version: '2.25.4' }, publishedAt: '2026-01-01T00:00:00Z' },
      { versionKey: { version: '2.9.0' }, publishedAt: '2020-01-01T00:00:00Z' },
      { versionKey: { version: '3.0.0-beta3' }, publishedAt: '2024-01-01T00:00:00Z', isDefault: true },
    ];
    expect(parseVersions({ versions })).toEqual({ current: { version: '2.25.4', published: '2026-01-01T00:00:00Z' }, first: '2020-01-01T00:00:00Z', count: 3 });
    expect(parseVersionDetails({ licenses: ['MIT'], relatedProjects: [{ projectKey: { id: 'evil.com/x' }, relationType: 'SOURCE_REPO' }] }).project).toBeNull();
  });
});

describe('dependency files', () => {
  it('reads a pom.xml: properties, parent, and libraries without a version', () => {
    const list = parseLibraryList(
      `<?xml version="1.0"?><project xmlns="http://maven.apache.org/POM/4.0.0">
        <parent><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId><version>3.1.0</version></parent>
        <groupId>com.x</groupId><artifactId>app</artifactId><version>1.0</version>
        <properties><log4j.version>\${base}</log4j.version><base>2.14.1</base></properties>
        <dependencies>
          <dependency><groupId>org.apache.logging.log4j</groupId><artifactId>log4j-core</artifactId><version>\${log4j.version}</version></dependency>
          <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
          <dependency><groupId>a</groupId><artifactId>b</artifactId><version>\${unknown}</version></dependency>
        </dependencies></project>`,
      'npm',
    );
    expect(list).toEqual({
      ecosystem: 'Maven',
      libraries: [
        { name: 'org.springframework.boot:spring-boot-starter-parent', version: '3.1.0' },
        { name: 'org.apache.logging.log4j:log4j-core', version: '2.14.1' },
      ],
      withoutVersion: ['org.springframework.boot:spring-boot-starter-web', 'a:b'],
    });
    expect(parseLibraryList('<project><dependency></project>', 'Maven')).toBeNull();
  });

  it('reads mvn dependency:list and tree, and Gradle', () => {
    expect(
      names('[INFO] The following files have been resolved:\n[INFO]    org.springframework:spring-core:jar:5.3.20:compile\n[INFO] |  +- io.netty:netty-x:jar:linux-x86_64:4.1.0.Final:runtime -- module x', 'npm'),
    ).toEqual(['org.springframework:spring-core 5.3.20', 'io.netty:netty-x 4.1.0.Final']);
    const gradle = parseLibraryList(
      "plugins {\n  id 'java'\n}\nimplementation 'com.google.code.gson:gson:2.8.5'\ntestImplementation(\"org.junit:junit-bom\")\n// runtimeOnly 'x:y:1'\nurl \"https://repo.x.com\"",
      'Maven',
    );
    expect(gradle?.libraries).toEqual([{ name: 'com.google.code.gson:gson', version: '2.8.5' }]);
    expect(gradle?.withoutVersion).toEqual(['org.junit:junit-bom']);
  });

  it('reads package.json and package-lock.json', () => {
    const list = parseLibraryList('{"dependencies":{"react":"^18.2.0","x":"*"},"devDependencies":{"@types/node":"~20.0.0"}}', 'Maven');
    expect(list).toEqual({ ecosystem: 'npm', libraries: [{ name: 'react', version: '18.2.0' }, { name: '@types/node', version: '20.0.0' }], withoutVersion: ['x'] });
    expect(names('{"packages":{"":{"version":"1.0.0"},"node_modules/a/node_modules/@b/c":{"version":"2.0.0"}}}', 'npm')).toEqual(['@b/c 2.0.0']);
    expect(parseLibraryList('{oops', 'npm')).toBeNull();
  });

  it('reads the files of the other languages', () => {
    expect(names('# web\nDjango==3.2\nrequests[socks]>=2.0 ; python_version > "3"\nflask', 'PyPI')).toEqual(['django 3.2', 'requests 2.0']);
    expect(names('module github.com/me/app\n\ngo 1.21\n\nrequire (\n\tgithub.com/gin-gonic/gin v1.7.0 // indirect\n)', 'Go')).toEqual(['github.com/gin-gonic/gin 1.7.0']);
    expect(names('[package]\nname = "app"\nversion = "0.1.0"\n[dependencies]\nserde = "1.0.100"\ntokio = { version = "1.0.0", features = ["full"] }', 'crates.io')).toEqual(['serde 1.0.100', 'tokio 1.0.0']);
    expect(names('GEM\n  specs:\n    rails (7.0.1)\n      actionpack (= 7.0.1)', 'RubyGems')).toEqual(['rails 7.0.1', 'actionpack 7.0.1']);
    expect(names("gem 'puma', '~> 5.0.0'", 'RubyGems')).toEqual(['puma 5.0.0']);
    expect(names('<PackageReference Include="Newtonsoft.Json" Version="12.0.1" />', 'npm')).toEqual(['Newtonsoft.Json 12.0.1']);
    expect(names('lodash@4.17.15\n@types/node 20.0.0', 'npm')).toEqual(['lodash 4.17.15', '@types/node 20.0.0']);
  });

  it('splits the names to compare', () => {
    expect(parseNames('React vs vue', 'npm')).toEqual(['React', 'vue']);
    expect(parseNames('react', 'npm')).toBeNull();
    expect(parseNames('gson, jackson', 'Maven')).toBeNull();
    expect(parseNames('Django, django', 'PyPI')).toBeNull();
  });
});

describe('flaws', () => {
  const affected = (name: string, ...events: object[][]) => events.map((list) => ({ package: { name }, ranges: [{ type: 'ECOSYSTEM', events: list }] }));

  it('finds the fix of the line in use, and counts a repeated flaw once', () => {
    const flaws = parseVulnerabilities(
      {
        vulns: [
          { id: 'PYSEC-1', aliases: ['CVE-1', 'GHSA-a'] },
          {
            id: 'GHSA-a', aliases: ['CVE-1', 'PYSEC-1'], summary: 'x', database_specific: { severity: 'HIGH' },
            affected: affected('django', [{ introduced: '2.2' }, { fixed: '2.2.28' }], [{ introduced: '3.2' }, { fixed: '3.2.13' }], [{ introduced: '4.0' }, { fixed: '4.0.4' }]),
          },
          { id: 'PYSEC-2', aliases: ['CVE-2'], affected: affected('django', [{ introduced: '0' }, { fixed: '3.2.20' }]) },
        ],
      },
      'Django',
      '3.2',
    );
    expect(flaws.map(({ id, fixed }) => [id, fixed])).toEqual([['GHSA-a', '3.2.13'], ['PYSEC-2', '3.2.20']]);
    expect(safeVersion(flaws)).toBe('3.2.20');
    expect(safeVersion([...flaws, { id: 'c', summary: '', severity: 'low', fixed: null }])).toBeNull();
  });
});

describe('Python package', () => {
  it('reads the name in several formats', () => {
    expect(parsePythonName('pip install Typing_Extensions')).toEqual({ name: 'typing-extensions', version: '' });
    expect(parsePythonName('requests[socks]==2.31.0')).toEqual({ name: 'requests', version: '2.31.0' });
    expect(parsePythonName('https://pypi.org/project/flask/')).toEqual({ name: 'flask', version: '' });
    expect(parsePythonName('a b')).toBeNull();
  });

  it('separates optional dependencies and replaces a whole license text', () => {
    const release = parsePythonRelease({
      info: {
        name: 'x', version: '1', license: 'Copyright (c)\nall the text', classifiers: ['License :: OSI Approved :: MIT License'],
        requires_dist: ['idna<4,>=2.5', 'PySocks!=1.5.7; extra == "socks"', 'tomli; python_version < "3.11"'], yanked: true, yanked_reason: 'bug',
      },
      urls: [{ packagetype: 'sdist', size: 9 }, { packagetype: 'bdist_wheel', size: 5, upload_time_iso_8601: '2026-05-14T19:25:26Z' }],
    });
    expect(release).toMatchObject({ license: 'MIT License', dependencies: ['idna', 'tomli'], optional: 1, size: 5, yanked: true, yankedReason: 'bug' });
  });
});
