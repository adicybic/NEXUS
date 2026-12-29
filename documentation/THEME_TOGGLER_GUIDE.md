# Night Vision / Theme Toggler Feature

## Overview
A dark mode / light mode toggle has been integrated into both the Admin and User dashboards at the top right corner.

## Features

### 🌙 Dark Mode (Night Vision)
- **Moon Icon**: Indicates dark mode is active
- **Yellow Color**: Moon icon appears in yellow when dark mode is on
- **Full Dark Theme**: All UI elements adapt to dark mode
- **Eye Comfort**: Reduces eye strain in low-light environments

### ☀️ Light Mode
- **Sun Icon**: Indicates light mode is active
- **Amber Color**: Sun icon appears in amber when light mode is on
- **Bright Theme**: Clean, bright interface for daytime use

## Location

### Admin Dashboard
- **Path**: `/admin`
- **Position**: Top right corner of header
- **Next to**: Notifications bell and user profile

### User Dashboard
- **Path**: `/app/dashboard`
- **Position**: Top right corner of header
- **Next to**: Notifications bell and user profile

## How to Use

1. **Click the Theme Toggle Button**
   - Located at top right corner of the header
   - Shows sun icon (light mode) or moon icon (dark mode)

2. **Automatic Theme Switch**
   - Page instantly switches between light and dark modes
   - All components adapt to the new theme
   - Smooth transition animation

3. **Persistent Storage**
   - Your theme preference is saved to browser localStorage
   - Theme persists across page refreshes
   - Theme persists across sessions

## Technical Details

### Component: `ThemeToggler.tsx`
- Location: `src/components/ThemeToggler.tsx`
- Lightweight and performant
- Uses Tailwind CSS dark mode class
- Stores preference in localStorage

### How It Works

1. **Toggle Button Click**
   ```
   User clicks theme toggle button
   ↓
   Check current theme state
   ↓
   Add/Remove 'dark' class from <html>
   ↓
   Save preference to localStorage
   ↓
   UI updates instantly
   ```

2. **On Page Load**
   ```
   Page loads
   ↓
   Check localStorage for saved theme
   ↓
   Apply saved theme or system preference
   ↓
   Component mounts with correct theme
   ```

### CSS Variables
Dark mode uses CSS variables defined in `index.css`:

**Light Mode (Default)**
- Background: White (#FFFFFF)
- Foreground: Dark Navy (#1A1F2E)
- Cards: White
- Text: Dark

**Dark Mode**
- Background: Dark Navy (#1A1F2E)
- Foreground: Light Gray (#F8F9FA)
- Cards: Dark Navy
- Text: Light

### Tailwind Configuration
- Dark mode enabled via class strategy
- Configured in `tailwind.config.ts`
- All components support dark mode

## Styling

### Button Appearance
- **Light Mode**: Gray background on hover
- **Dark Mode**: Dark gray background on hover
- **Smooth Transitions**: 300ms animation
- **Accessible**: Proper contrast ratios

### Icons
- **Sun Icon**: 5x5 SVG, amber color in light mode
- **Moon Icon**: 5x5 SVG, yellow color in dark mode
- **Smooth Rotation**: Icons transition smoothly

## Browser Support

- ✅ Chrome/Edge (Latest)
- ✅ Firefox (Latest)
- ✅ Safari (Latest)
- ✅ Mobile browsers

## Accessibility

- **ARIA Label**: "Toggle theme"
- **Title Attribute**: Shows current mode
- **Keyboard Accessible**: Can be focused and activated
- **High Contrast**: Works with accessibility settings

## Customization

### Change Colors
Edit `src/components/ThemeToggler.tsx`:
```tsx
// Light mode icon color
className="w-5 h-5 text-amber-500"

// Dark mode icon color
className="w-5 h-5 text-yellow-500"
```

### Change Animation Speed
Edit the className:
```tsx
className="transition-all duration-300" // Change 300 to desired ms
```

### Change Icon Size
Edit the SVG viewBox and className:
```tsx
className="w-5 h-5" // Change to w-6 h-6 for larger
```

## Troubleshooting

### Theme Not Persisting
- Check if localStorage is enabled in browser
- Clear browser cache and try again
- Check browser console for errors

### Theme Not Applying
- Refresh page (Ctrl+Shift+R for hard refresh)
- Check if Tailwind CSS is properly compiled
- Verify `dark` class is being added to `<html>`

### Icons Not Showing
- Check if Material Symbols font is loaded
- Verify SVG paths are correct
- Check browser console for errors

## Future Enhancements

- [ ] System preference detection
- [ ] Theme transition animations
- [ ] Custom theme colors
- [ ] Theme scheduling (auto-switch at sunset)
- [ ] Multiple theme options (blue, green, etc.)
- [ ] Theme sync across tabs

## Files Modified

1. `src/components/ThemeToggler.tsx` - New component
2. `src/layouts/AdminLayout.tsx` - Added theme toggler
3. `src/layouts/DashboardLayout.tsx` - Added theme toggler
4. `src/index.css` - Dark mode CSS variables (already configured)
5. `tailwind.config.ts` - Dark mode config (already configured)
