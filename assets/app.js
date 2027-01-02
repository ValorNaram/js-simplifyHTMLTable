// Utils
// Human generated

/**
	* Sanitize HTML content.
	* @param {string} htmlContent
	* @returns {HTMLDivElement}
	*/
function isolateHTML(htmlContent) {
	const noContainer = document.createElement("div");
	let customSanitizer;

	try {
		customSanitizer = new Sanitizer({
			attributes: ["lang", "src", "href", "width", "height", "rowspan", "colspan", "scope"],
			dataAttributes: true,
		});
	} catch (error) {
		throw new BrowserNotSupported(
			"Browser does not support sanitizing HTML input.",
			{ cause: { code: "HTMLSanitizingNotSupported" } },
		);
	}

	noContainer.setHTML(htmlContent, { sanitizer: customSanitizer });
	return noContainer;
}

// Table extraction
// AI generated

/**
 * Searches for <table>-elements inside the specified 'elem' HTMLElement
 *
 * @param {HTMLDivElement} elem - The container to search inside
 * @returns {HTMLTableElement[]} A list of found <table>-elements
 */
function find_table(elem) {
	// Step 1: Search for <table>-elements directly
	const tables = Array.from(elem.getElementsByTagName("table"));
	if (tables.length > 0) {
		return tables;
	}

	// Step 2: No table has been found in step 1. Assume raw HTML code and attempt to parse it
	const htmlElemTree = isolateHTML(elem.innerText);
	// Find all tables in parsed HTML
	return Array.from(htmlElemTree.getElementsByTagName("table"));
}

/**
 * Removes all attributes in all elements in a table
 * except scope, colspan, rowspan und lang.
 *
 * @param {HTMLTableElement} tableElem - Die zu bereinigende Tabelle.
 */
function clean_table(tableElem) {
	const allElements = tableElem.getElementsByTagName("*");

	for (let i = 0; i < allElements.length; i++) {
		const element = allElements[i];

		const allowedAttributes = ["scope", "colspan", "rowspan", "lang"];

		const attributes = Array.from(element.attributes);

		for (const attr of attributes) {
			if (!allowedAttributes.includes(attr.name)) {
				element.removeAttribute(attr.name);
			}
		}
	}
}

// Common Accessibility Fixes
// Human and AI generated hand in hand together: Both created and edited the code

/**
 * Check, if the entire content of a element and its children are visually bold
 *
 * @param {HTMLElement} element
 * @returns {boolean} True if to be considered visually bold. False otherwise
 */
function isEntirelyBold(element) {
	const childNodes = element.childNodes;
	for (let i = 0; i < childNodes.length; i++) {
		const node = childNodes[i];

		if (node.nodeType === Node.TEXT_NODE) {
			// Text Node: Check its parent node
			const parent = node.parentNode;
			if (parent && parent.nodeType === Node.ELEMENT_NODE) {
				const fontWeight = parseFloat(window.getComputedStyle(parent).fontWeight);
				// A font-weight > 400 counts as 'bold' (bold, 700, 900, etc.)
				if (isNaN(fontWeight) || fontWeight <= 400) {
					return false;
				}
			}
		} else if (node.nodeType === Node.ELEMENT_NODE) {
			// Check boldness of children recursively
			if (!isEntirelyBold(node)) {
				return false;
			}
		}
	}

	// We treat elements which are empty as bold
	// TODO: Introduced bug: This would turn a row consisting of empty cells into a row with headers cause all empty cells are treated as bold. But a row without content is semantically not correct, so it is perhaps the fault of the table author and not ours.
	return true;
}

/**
 * Sorts cells/rows in <thead> and <tbody> based on whether they are column level headers or not
 * Considers rows as column level headings, if all their cells are visually bold and come first or after other rows with column level headings.
 * Considers cells which are visually bold as row level headings, if these come first or come after other row level headings.
 *
 * @param {HTMLTableElement} tableElem - Table to fix
 */
function fx_common_accessibility_errors(tableElem) {
	if (!tableElem || !tableElem.rows) {
		return;
	}

	// Create <thead> if it is not existing
	let theadElem =
		Array.from(tableElem.getElementsByTagName("thead")).length > 0
			? tableElem.getElementsByTagName("thead")[0]
			: null;
	if (theadElem == null) {
		theadElem = document.createElement("thead");
		tableElem.insertBefore(theadElem, tableElem.firstElementChild);
	}

	// Create <tbody> if it is not existing
	let tbodyElem =
		Array.from(tableElem.getElementsByTagName("tbody")).length > 0
			? tableElem.getElementsByTagName("tbody")[0]
			: null;
	if (tbodyElem == null) {
		tbodyElem = document.createElement("tbody");
		tableElem.insertBefore(tbodyElem, theadElem);
	}

	let rows = Array.from(tableElem.rows);

	// --- Check rows ---

	// Determine column heading cells and non-heading cells
	for (let i = 0; i < rows.length; i++) {
		let rowIsBold = true;
		const cells = rows[i].cells;

		for (let j = 0; j < cells.length; j++) {
			if (!isEntirelyBold(cells[j])) {
				rowIsBold = false;
				break;
			}
		}

		if (rowIsBold) {
			theadElem.append(rows[i]);
			setRowAsHeader(rows[i]);
		} else {
			tbodyElem.append(rows[i]);
			removeScopeAttribute(rows[i])
		}
	}

	// --- Check columns ---
	rows = Array.from(tbodyElem.children)

	for (let r = 0; r < rows.length; r++) {
		let colIsBold = true;

		for (let c = 0; c < rows[r].cells.length; c++) {
			if (rows[r].cells[c].hasAttribute("scope") || !isEntirelyBold(rows[r].cells[c])) {
				colIsBold = false;
				break;
			}

			if (colIsBold) {
				setCellAsHeader(rows[r].cells[c]);
			}
		}
	}
}

/**
 * Convert all cells to <th> with scope="col".
 *
 * @param {HTMLTableRowElement} row - Row containing the cells to convert
 */
function setRowAsHeader(row) {
	for (let i = 0; i < row.cells.length; i++) {
		const cell = row.cells[i];
		if (cell.tagName.toLowerCase() === "td") {
			const th = document.createElement("th");
			th.scope = "col";

			th.innerHTML = cell.innerHTML;
			Array.from(cell.attributes).forEach((attr) => th.setAttribute(attr.name, attr.value));
			cell.parentNode.replaceChild(th, cell);
		} else if (cell.tagName.toLowerCase() === "th") {
			cell.scope = "col";
		}
	}
}

/**
 * Remove scope attribute of all cells in that row
 * @param {HTMLTableRowElement} row 
 */
function removeScopeAttribute(row) {
	for (let i = 0; i < row.cells.length; i++) {
		row.cells[i].removeAttribute("scope");
	}
}

/**
 * Set a cell as <th> with scope="row".
 *
 * @param {HTMLTableCellElement} cell - Cell to convert
 */
function setCellAsHeader(cell) {
	if (cell.tagName.toLowerCase() === "td") {
		const th = document.createElement("th");
		th.scope = "row";
		th.innerHTML = cell.innerHTML;
		Array.from(cell.attributes).forEach((attr) =>
      th.setAttribute(attr.name, attr.value),
    );
		cell.parentNode.replaceChild(th, cell);
	} else if (cell.tagName.toLowerCase() === "th") {
		cell.scope = "row";
	}
}

// Human generated

const inputElem = document.getElementById("inputByVisualPaste");
const simpleTableToggle = document.getElementById("simpleTableToggle");
const complicatedTableContainer = document.getElementById("complicatedTableContainer");
const simpleTablesContainer = document.getElementById("simpleTablesContainer");

function main__displayTable() {
	let tables = find_table(inputElem);
	// TODO: Add support for multiple tables
	let firstTable = tables[0];
	clean_table(firstTable);
	fx_common_accessibility_errors(firstTable);

	document.getElementById("setup").style.display = "none";
	document.getElementsByTagName("main")[0].style.display = "block";
	complicatedTableContainer.append(firstTable);
}

function generateSimpleTables(htmlTableElem) {
	simpleTablesContainer.innerHTML = "";

	let simpleHTMLTables = SimplifyHTMLTable.Util.generateSimpleHTMLTablesOutOfComplicatedHTMLTable(htmlTableElem);

	for (simpleHTMLTable of simpleHTMLTables) {
		simpleHTMLTable.setAttribute("hidden", "true");
	}

	simpleTablesContainer.append(...simpleHTMLTables);
}

function toggleBetweenSimpleTablesAndTheComplicatedTable() {
	if (simpleTablesContainer.children.length == 0) {
		generateSimpleTables(complicatedTableContainer.firstElementChild);
	}
	
	SimplifyHTMLTable.Util.toggleSimpleHTMLTableAndComplicatedHTMLTable(
		complicatedTableContainer.firstElementChild.getAttribute(SimplifyHTMLTable.Util.tableReferenceForLinkAttribute)
	);
}
simpleTableToggle.addEventListener("change", toggleBetweenSimpleTablesAndTheComplicatedTable);

document.querySelector("form input[type=button]").addEventListener("click", main__displayTable)