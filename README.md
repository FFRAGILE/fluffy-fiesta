# Link Dooni 🔗

A stunning, interactive link organizer with customizable themes, multiple view modes, and advanced features like connection mapping and password-protected boxes.

## ✨ Features

### 🎨 **Theme System**
- **4 Built-in Themes**: Rainbow, Green, Blue, and Purple
- **Custom Theme Creator**: Design your own color scheme with live preview
- **Quick Theme Presets**: 8 preset color combinations for instant customization
- Persistent theme storage

### 📦 **Box Management**
- Create unlimited link boxes with custom titles
- Customize box colors for visual organization
- Lock boxes with passwords for privacy
- Rename and manage box properties with context menus
- Delete boxes (with confirmation)

### 🔗 **Link Management**
- Add links with custom names and URLs
- Auto-suggest link names from URLs
- Delete individual links easily
- Support for local file access (browser File System API)
- Visual indicators for link types (URL vs file)

### 👁️ **Multiple View Modes**
1. **Grid View**: Responsive card-based layout (default)
2. **Sidebar View**: Compact sidebar navigation with main content area
3. **Accordion View**: Expandable/collapsible boxes
4. **Tree Mode**: Floating desktop-style widgets with connection mapping

### 🌳 **Tree Mode Features**
- Drag and drop floating widgets (hold Ctrl)
- Zoom in/out on widgets (Ctrl + Mouse Wheel)
- Visual connection mapping between links
- Draggable connections with double-click to delete
- Repositionable UI elements (search, stats, theme selector, navigator)

### 🔍 **Search & Navigation**
- Real-time link search (Ctrl+F)
- Box navigator sidebar with quick access
- Visual highlight when scrolling to boxes
- Live filtering across all boxes and links

### 💾 **Data Management**
- **Auto-save**: All changes saved to browser localStorage
- **Export**: Download backup as JSON file
- **Import**: Restore from previously saved backups
- **Clear All**: Reset and start fresh (with confirmation)

### 🔐 **Security**
- Password-protect individual boxes
- Lock overlay prevents access to content
- Secure password validation
- Unlock boxes when needed

### 🎯 **Connection System**
- Visual connection lines between related links
- Drag from connector dots to create connections
- Double-click connections to remove
- Perfect for mapping relationships and workflows

### ⏰ **Additional Features**
- Digital clock display (updates every second)
- Real-time box and link count
- Smooth animations and transitions
- Responsive particle background
- Keyboard shortcuts support

## 🚀 Getting Started

### Open the Application
1. Open `index.html` in your web browser
2. Start organizing your links immediately

No installation or dependencies required - it's a pure HTML/CSS/JavaScript app!

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + N` | Create new box |
| `Ctrl + F` | Open search (focus search input) |
| `Enter` (in search) | Open first matching link |
| `Ctrl + Mouse Drag` (Tree Mode) | Move widgets |
| `Ctrl + Mouse Wheel` (Tree Mode) | Zoom widgets in/out |

## 🎮 Controls

### Adding Links
1. Click on a box
2. Enter link name and URL
3. Click the `+` button or use the file browser
4. Links appear instantly

### Creating Boxes
- Click `+ New Box` button
- Enter box name in the prompt
- New box appears in current view

### Changing Themes
1. Click the theme circle (top-left)
2. Select a preset theme OR
3. Click the sparkle icon for custom theme creator
4. Adjust colors with the color picker
5. Click "✨ Apply Theme"

### Managing Boxes (Context Menu)
Right-click (Ctrl+Click) on any box to:
- 🎨 Change box color
- 🔒 Lock/unlock with password
- ✏️ Rename the box
- 🗑️ Delete the box

### Switching View Modes
Click the view mode button to cycle through:
- Grid → Sidebar → Accordion → Tree → Grid...

### Using Tree Mode
1. Switch to Tree Mode
2. Hold **Ctrl** and drag to move any widget
3. Use **Ctrl + Mouse Wheel** to zoom widgets
4. Drag from link connector dots to create connections
5. Double-click connections to delete

## 💾 Data Storage

All data is stored in your browser's **localStorage** with the key `linkdoni-rgb-data`. This means:
- ✅ Your data persists between sessions
- ✅ Your data stays on your device (no cloud sync)
- ⚠️ Clearing browser data will remove your links
- 💡 Export regularly as backup!

## 📱 Browser Compatibility

- ✅ **Chrome/Chromium** (full support including File System API)
- ✅ **Firefox** (full support except local file access)
- ✅ **Safari** (full support except local file access)
- ✅ **Edge** (full support including File System API)
- ⚠️ Older browsers may have limited CSS support

### File System Access
Local file browsing requires:
- Chrome, Edge, or Opera (supported)
- File System Access API enabled

## 🎨 Customization

### Colors & CSS
Edit `style.css` to customize:
- Accent colors
- Border styles
- Animation speeds
- Font sizes
- Theme variables

### Particle System
Configure particle count and behavior in `script.js`:
```javascript
const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 15000), 1500);
