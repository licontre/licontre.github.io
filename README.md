# Pipeline Resume

A static resume website styled after the Jenkins Blue Ocean pipeline view, hosted on GitHub Pages at https://licontre.github.io/.

All resume content lives in `resume.json`. A Node.js script turns it into plain HTML and CSS. There is no server, framework or external dependency.

## Features

- Green header with name, Branch, Commit, Role and Location
- **Pipeline:** graph from Start to End, with parallel branches, SVG connectors, a pulsing current role and expandable console steps
- **Text Mode:** a plain, ATS-friendly version
- **Jenkinsfile:** the same data shown as a syntax-highlighted Declarative pipeline
- **Artifacts (PDF):** prints a clean A4 resume

## Files

| File | Purpose | Edit by hand? |
|---|---|---|
| `resume.json` | All resume content | Yes |
| `generate.js` | Builds the HTML and CSS; holds the styles | Yes |
| `app.js` | Tabs, stage selection, connectors, PDF button | Yes |
| `index.html` | Generated page | No, it is overwritten |
| `style.css` | Generated styles | No, it is overwritten |
| `assets/` | Certificates and other linked files | Yes |

## Usage

You need [Node.js](https://nodejs.org/) to run the generator. No `npm install` is required.

```bash
node generate.js      # reads resume.json, writes index.html and style.css
open index.html       # preview on macOS
```

## Publishing

```bash
node generate.js
git add -A
git commit -m "Update resume"
git push
```

GitHub Pages serves the committed files, so always run the generator **before** committing.

## `resume.json` reference

The structure is **stages → branches → steps**.

```json
{
  "name": "Your Name",
  "role": "Your Role",
  "location": "City, Country",
  "branch": "main",
  "commit": "v1.0",
  "color": "#6db33f",
  "stages": [
    {
      "name": "Work Experience",
      "branches": [
        {
          "name": "Career",
          "steps": [
            {
              "title": "Job title, Company",
              "date": "Jan 2023 – Present",
              "current": true,
              "prose": true,
              "cmd": "deploy company",
              "out": ["Description of the role"]
            }
          ]
        }
      ]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `name`, `role`, `location` | Header and page title |
| `branch`, `commit`, `color` | Optional header labels and header colour |
| `stages[].name` | Column title; stages appear in the listed order |
| `branches[].name` | Node label; two or more branches are drawn in parallel |
| `steps[].title` | Heading of the expandable row |
| `steps[].out` | List of output lines; web, `assets/` and email addresses become links when they are the whole line |
| `steps[].date`, `cmd` | Optional date and terminal-style command |
| `steps[].current` | Optional; `true` adds the pulsing marker |
| `steps[].prose` | Optional; `true` shows paragraphs instead of bullets |

## Common changes

- **New job:** add a step at the top of the Work Experience steps, and move `"current": true` to it.
- **Parallel path:** add another object to a stage's `branches`.
- **New stage:** add an object to `stages`.
- **Styling:** edit the CSS block at the end of `generate.js`.

## PDF export

Click **Artifacts (PDF)** and choose "Save as PDF". The print layout uses the Text Mode content, without the web interface. Turn off the browser's headers and footers for a cleaner page.

## Troubleshooting

- **Changes don't show:** run `node generate.js`, then reload. Online, wait a minute or two and force-refresh.
- **The generator fails with a JSON error:** look for a missing or trailing comma, or an unescaped double quote.
- **Certificate links are broken:** check that the file exists under `assets/` with the same name.

## Privacy

This site and its repository are public. Leave out phone numbers, ID numbers, home addresses and confidential employer information. Deleted text remains in the Git history.
