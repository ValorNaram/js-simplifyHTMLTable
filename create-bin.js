import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


// Read the content of the JS bundle file
const bundlePath = path.join(__dirname, 'dist_browser', 'jssimplifyhtmltable-bundle.js');
const jsAppPath = path.join(__dirname, 'assets', 'app.js');
const bundleContent = fs.readFileSync(bundlePath, 'utf8') + fs.readFileSync(jsAppPath, 'utf8');

// Read the content of the CSS file
const cssPath_app = path.join(__dirname, 'assets', 'app.css');
const cssPath_table = path.join(__dirname, "assets", "table.css");
const cssContent = fs.readFileSync(cssPath_app, "utf8") + fs.readFileSync(cssPath_table, "utf8");

// Read the content of the index.html file
const indexPath = path.join(__dirname, "demos", "app.html");
const destinationPath = path.join(__dirname, "bin", "SimplifyHTMLTable.html");
let indexContent = fs.readFileSync(indexPath, 'utf8');

// Inject the CSS content into the index.html file within a style block in the head section
if (indexContent.indexOf("<style>") == -1) {
  const styleTag = `<style>${cssContent}</style>`;
  indexContent = indexContent.replace('</head>', styleTag + '</head>');
}

indexContent = indexContent
  .replace(new RegExp('<link .*?rel="stylesheet" .+?/>', "gm"), "")
  .replace(new RegExp(".+?script.*?</script.+?$", "gm"), "");

// Inject the JS bundle content into the index.html file within a script defer block
if (indexContent.indexOf("<script") == -1) {
  const scriptTag = `<script defer>${bundleContent.replace(new RegExp("//.+?\.map", 'gm'), '')}</script>`;
  indexContent = indexContent.replace('</body>', scriptTag + '</body>');
}

fs.mkdirSync(path.dirname(destinationPath), { recursive: true})

// Write the updated content back to the index.html file
fs.writeFileSync(destinationPath, indexContent);