---
Task ID: 2
Agent: Main
Task: Update payment button, move navigation to top with 3-dot menu, remove white backgrounds from character sprites

Work Log:
- Generated 5 new character sprite images with colored backgrounds (green for Upin, yellow for Ipin) instead of white - mix-blend-mode: multiply will properly blend these
- Copied user uploaded CORIS|UpinPay logo to public/qris-pay-button.png
- Updated Pay Button to use CORIS|UpinPay logo image with mix-blend-screen on green gradient button
- Replaced Header component with new version that includes 3-dot menu (MoreVertical icon) with dropdown
- Dropdown menu has: Home and Cek Transaksi options with active state highlighting
- Added click-outside-to-close functionality for the dropdown menu
- Removed BottomNav component entirely from page.tsx
- Removed pb-20 padding from main container (was for bottom nav)
- Added simple footer with "Powered by UpinPay" text
- All lint checks pass, dev server compiles successfully

Stage Summary:
- Navigation now only at top via 3-dot (⋮) menu with Home + Cek Transaksi
- Bottom navigation bar completely removed
- QRIS payment button now shows CORIS|UpinPay logo image
- Character sprites regenerated with green/yellow backgrounds for proper mix-blend-mode multiply blending
