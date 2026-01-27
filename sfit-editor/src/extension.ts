import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    console.log('SFIT Editor extension is now active!');

    // Register the custom editor provider
    context.subscriptions.push(
        vscode.window.registerCustomEditorProvider(
            SFITEditorProvider.viewType,
            new SFITEditorProvider(context),
            {
                webviewOptions: {
                    retainContextWhenHidden: true,
                },
            }
        )
    );
}

class SFITEditorProvider implements vscode.CustomTextEditorProvider {
    public static readonly viewType = 'sfit.editor';

    constructor(private readonly context: vscode.ExtensionContext) {}

    public async resolveCustomTextEditor(
        document: vscode.TextDocument,
        webviewPanel: vscode.WebviewPanel
    ): Promise<void> {
        // Setup initial content
        webviewPanel.webview.options = {
            enableScripts: true,
        };
        webviewPanel.webview.html = this.getHtmlForWebview(webviewPanel.webview);

        // Update the webview when the document changes
        const changeDocumentSubscription = vscode.workspace.onDidChangeTextDocument(e => {
            if (e.document.uri.toString() === document.uri.toString()) {
                webviewPanel.webview.postMessage({
                    type: 'update',
                    text: document.getText(),
                });
            }
        });

        // Handle messages from the webview
        webviewPanel.webview.onDidReceiveMessage(e => {
            switch (e.type) {
                case 'updateDocument':
                    this.updateTextDocument(document, e.text);
                    return;
            }
        });

        // When the panel becomes active, update the document if needed
        webviewPanel.onDidChangeViewState(e => {
            if (webviewPanel.active) {
                webviewPanel.webview.postMessage({
                    type: 'update',
                    text: document.getText(),
                });
            }
        });

        // Set initial document content
        webviewPanel.webview.postMessage({
            type: 'update',
            text: document.getText(),
        });
    }

    private updateTextDocument(document: vscode.TextDocument, text: string) {
        const edit = new vscode.WorkspaceEdit();
        edit.replace(
            document.uri,
            new vscode.Range(0, 0, document.lineCount, 0),
            text
        );
        return vscode.workspace.applyEdit(edit);
    }

    private getHtmlForWebview(webview: vscode.Webview): string {
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>SFIT Editor</title>
                <style>
                    body, html {
                        margin: 0;
                        padding: 0;
                        height: 100%;
                        overflow: hidden;
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    }
                    
                    .container {
                        display: flex;
                        flex-direction: column;
                        height: 100vh;
                        padding: 20px;
                    }
                    
                    .header {
                        margin-bottom: 20px;
                        padding-bottom: 10px;
                        border-bottom: 1px solid #e0e0e0;
                    }
                    
                    .header h1 {
                        margin: 0;
                        color: #333;
                        font-size: 1.5em;
                    }
                    
                    .editor-container {
                        display: flex;
                        flex: 1;
                        gap: 20px;
                        overflow: hidden;
                    }
                    
                    .xml-editor, .visual-editor {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        overflow: hidden;
                    }
                    
                    .editor-header {
                        background-color: #f5f5f5;
                        padding: 8px 12px;
                        font-weight: bold;
                        border-bottom: 1px solid #ddd;
                    }
                    
                    .xml-editor textarea {
                        flex: 1;
                        border: none;
                        padding: 12px;
                        font-family: 'Consolas', 'Courier New', monospace;
                        font-size: 14px;
                        resize: none;
                        outline: none;
                    }
                    
                    .visual-preview {
                        flex: 1;
                        padding: 12px;
                        overflow: auto;
                        background-color: #fafafa;
                    }
                    
                    .xml-tag {
                        color: #0066cc;
                    }
                    
                    .xml-attribute {
                        color: #cc6600;
                    }
                    
                    .xml-value {
                        color: #009900;
                    }
                    
                    .xml-comment {
                        color: #999;
                    }
                    
                    .form-group {
                        margin-bottom: 15px;
                    }
                    
                    .form-group label {
                        display: block;
                        margin-bottom: 5px;
                        font-weight: bold;
                    }
                    
                    .form-group input, .form-group select {
                        width: 100%;
                        padding: 8px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        box-sizing: border-box;
                    }
                    
                    .btn {
                        background-color: #007acc;
                        color: white;
                        border: none;
                        padding: 8px 15px;
                        border-radius: 4px;
                        cursor: pointer;
                        margin-right: 10px;
                    }
                    
                    .btn:hover {
                        background-color: #005a9e;
                    }
                    
                    .element-tree {
                        padding: 10px;
                        background-color: white;
                        border-radius: 4px;
                        min-height: 200px;
                    }
                    
                    .tree-item {
                        margin: 5px 0;
                        padding-left: 20px;
                    }
                    
                    .tree-item-root {
                        padding-left: 0;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>SFIT Visual Editor</h1>
                        <p>Edit your .sfit files with both XML and visual interfaces</p>
                    </div>
                    
                    <div class="editor-container">
                        <div class="xml-editor">
                            <div class="editor-header">XML Editor</div>
                            <textarea id="xmlInput" placeholder="Enter XML content here..."></textarea>
                        </div>
                        
                        <div class="visual-editor">
                            <div class="editor-header">Visual Preview</div>
                            <div id="visualPreview" class="visual-preview">
                                <div class="element-tree">
                                    <div class="tree-item tree-item-root">SFIT Document</div>
                                    <div class="tree-item">└─ Elements will appear here</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin-top: 20px; display: flex; gap: 10px;">
                        <button class="btn" id="parseBtn">Parse XML</button>
                        <button class="btn" id="formatBtn">Format XML</button>
                        <button class="btn" id="addElementBtn">Add Element</button>
                    </div>
                </div>

                <script>
                    (function() {
                        const vscode = acquireVsCodeApi();
                        
                        const xmlInput = document.getElementById('xmlInput');
                        const parseBtn = document.getElementById('parseBtn');
                        const formatBtn = document.getElementById('formatBtn');
                        const addElementBtn = document.getElementById('addElementBtn');
                        const visualPreview = document.getElementById('visualPreview');
                        
                        // Handle messages from the extension
                        window.addEventListener('message', event => {
                            const message = event.data;
                            switch (message.type) {
                                case 'update':
                                    xmlInput.value = message.text;
                                    updateVisualPreview(message.text);
                                    break;
                            }
                        });
                        
                        // Send updates back to the extension
                        xmlInput.addEventListener('input', () => {
                            vscode.postMessage({
                                type: 'updateDocument',
                                text: xmlInput.value
                            });
                        });
                        
                        // Parse button functionality
                        parseBtn.addEventListener('click', () => {
                            updateVisualPreview(xmlInput.value);
                        });
                        
                        // Format button functionality
                        formatBtn.addEventListener('click', () => {
                            try {
                                const formatted = formatXml(xmlInput.value);
                                xmlInput.value = formatted;
                                vscode.postMessage({
                                    type: 'updateDocument',
                                    text: formatted
                                });
                            } catch (e) {
                                console.error('Error formatting XML:', e);
                            }
                        });
                        
                        // Add element button functionality
                        addElementBtn.addEventListener('click', () => {
                            const newElement = '<element name="newItem" value="newValue" />';
                            const currentText = xmlInput.value;
                            if (currentText.trim() === '') {
                                xmlInput.value = '<root>' + newElement + '</root>';
                            } else {
                                xmlInput.value = currentText.replace(/(<\\/(\\w+)>)/, newElement + '$1');
                            }
                            
                            vscode.postMessage({
                                type: 'updateDocument',
                                text: xmlInput.value
                            });
                        });
                        
                        // Format XML function
                        function formatXml(xml) {
                            const PADDING = ' '.repeat(2); // set desired indent size here
                            const reg = /(>)(<)(\\/?)/g;
                            let formatted = xml.replace(reg, '$1\\n$2$3');
                            let pad = 0;
                            formatted = formatted.split('\\n').map((line) => {
                                let indent = 0;
                                if (line.match(/.+<\\/(\\w+)/)) {
                                    indent = 0;
                                } else if (line.match(/<\\/?\\w[^>]*[^\\/]>/)) {
                                    indent = 1;
                                } else if (line.match(/<\\/?\\/w/)) {
                                    indent = -1;
                                }
                                
                                pad += indent;
                                return PADDING.repeat(Math.max(pad - indent, 0)) + line;
                            }).join('\\n');
                            
                            return formatted;
                        }
                        
                        // Update visual preview based on XML
                        function updateVisualPreview(xmlContent) {
                            try {
                                // Simple XML parsing for visualization
                                const parser = new DOMParser();
                                const doc = parser.parseFromString(xmlContent, 'text/xml');
                                
                                // Check for parsing errors
                                const parserError = doc.querySelector('parsererror');
                                if (parserError) {
                                    visualPreview.innerHTML = '<div style="color: red;">XML Parse Error: ' + parserError.textContent + '</div>';
                                    return;
                                }
                                
                                // Build visual representation
                                let html = '<div class="element-tree">';
                                html += buildTree(doc.documentElement, 0);
                                html += '</div>';
                                
                                visualPreview.innerHTML = html;
                            } catch (e) {
                                visualPreview.innerHTML = '<div style="color: red;">Error parsing XML: ' + e.message + '</div>';
                            }
                        }
                        
                        // Build tree representation of XML elements
                        function buildTree(element, level) {
                            if (!element) return '';
                            
                            const prefix = level === 0 ? '└─ ' : '&nbsp;&nbsp;└─ ';
                            const indent = '&nbsp;'.repeat(level * 4);
                            
                            let html = '<div class="tree-item' + (level === 0 ? ' tree-item-root' : '') + '">';
                            html += indent + prefix + '<span class="xml-tag">&lt;' + element.tagName + '</span>';
                            
                            // Add attributes
                            for (let attr of element.attributes) {
                                html += ' <span class="xml-attribute">' + attr.name + '</span>=<span class="xml-value">"' + attr.value + '"</span>';
                            }
                            
                            html += '<span class="xml-tag">&gt;</span>';
                            
                            // Add child elements or text content
                            if (element.children.length > 0) {
                                html += '</div>';
                                for (let child of element.children) {
                                    html += buildTree(child, level + 1);
                                }
                            } else if (element.textContent && element.textContent.trim()) {
                                html += ' <span class="xml-value">' + element.textContent.trim() + '</span>';
                                html += '<span class="xml-tag">&lt;/' + element.tagName + '&gt;</span>';
                                html += '</div>';
                            } else {
                                html += '<span class="xml-tag">/&gt;</span>';
                                html += '</div>';
                            }
                            
                            return html;
                        }
                        
                        // Initial update
                        updateVisualPreview(xmlInput.value);
                    }());
                </script>
            </body>
            </html>
        `;
    }
}

export function deactivate() {}