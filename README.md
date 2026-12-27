# Pipeline Resume

A static resume website styled after the Jenkins Blue Ocean pipeline view, hosted on GitHub Pages at https://licontre.github.io/.

All resume content lives in `resume.json`. JavaScript reads it on each page load and builds the page. There is no build step, framework or external dependency.

## Features

- Green header with name, Branch, Commit, Role and Location
- **Pipeline:** graph from Start to End, with parallel branches, SVG connectors, a pulsing current role and expandable console steps
- **Text Mode:** a plain, ATS-friendly version
- **Jenkinsfile:** the same data shown as a syntax-highlighted Declarative pipeline
- One scrolling page: the tabs stay at the top, jump to each section and follow your position
- **Artifacts (PDF):** prints a clean A4 resume

## Files

| File | Purpose |
|---|---|
| `resume.json` | All resume content. This is the only file you need to edit |
| `index.html` | Page shell |
| `app.js` | Reads the JSON and renders the page |
| `style.css` | Styles |
| `assets/` | Certificates and other linked files |

## Make your own

1. Fork this repository. For an address like `https://<user>.github.io/`, name it `<user>.github.io`.
2. In **Settings → Pages**, choose **Deploy from a branch**, then your main branch and `/ (root)`.
3. Replace `resume.json` and the files in `assets/` with your own.
4. Commit and push, wait for Pages to publish, then reload the URL.

To preview locally, run `python3 -m http.server 8000` and open http://localhost:8000. Opening `index.html` directly does not work, because browsers block reading the JSON from disk.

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
- **Styling:** edit `style.css`.

## PDF export

Click **Artifacts (PDF)** and choose "Save as PDF". The print layout uses the Text Mode content, without the web interface. Turn off the browser's headers and footers for a cleaner page.

## Troubleshooting

- **Changes don't show:** wait a minute or two for Pages to publish, then force-refresh.
- **"Could not load resume.json":** check for a missing or trailing comma, or an unescaped double quote. Locally, use the preview server.
- **Certificate links are broken:** check that the file exists under `assets/` with the same name.

## Privacy

This site and its repository are public. Leave out phone numbers, ID numbers, home addresses and confidential employer information. Deleted text remains in the Git history.
