# SFIT File Editor

A Visual Studio Code extension that provides visual editing capabilities for `.sfit` files containing XML data.

## Features

- **Dual Editor Interface**: Edit `.sfit` files using both a raw XML editor and a visual representation
- **Real-time Synchronization**: Changes in either view are immediately reflected in the other
- **XML Parsing**: Visual tree representation of XML structure
- **Syntax Highlighting**: Proper highlighting for XML content in `.sfit` files
- **Formatting Tools**: Built-in XML formatting capabilities
- **Element Management**: Easy addition and modification of XML elements

## How It Works

The SFIT Editor provides a custom editor view with two panels:

1. **XML Editor**: A text-based editor for direct XML manipulation
2. **Visual Preview**: A tree-based visualization of the XML structure

The editor automatically detects `.sfit` files and provides the custom editing interface. Changes made in either panel are synchronized in real-time.

## Installation

1. Clone or download this extension
2. Open the folder in VS Code
3. Press `F5` to launch a new window with the extension loaded
4. Open a `.sfit` file to use the visual editor

## Usage

- Open any file with the `.sfit` extension
- Edit XML content in the left panel
- See the visual representation update in the right panel
- Use the buttons at the bottom to format XML or add new elements

## Development

The extension is built using VS Code's Custom Editor API. The visual interface is implemented as a Webview with HTML, CSS, and JavaScript that communicates with the extension host.

## Files Structure

- `package.json`: Extension manifest and configuration
- `src/extension.ts`: Main extension logic
- `syntaxes/sfit.json`: Syntax highlighting rules for SFIT files
- `language-configuration.json`: Language-specific settings
- `tsconfig.json`: TypeScript compilation settings