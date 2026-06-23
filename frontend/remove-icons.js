const fs = require('fs');
const path = require('path');

const replaceInFile = (filePath, replacements) => {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Remove react-icons import
  content = content.replace(/import\s+{([^}]+)}\s+from\s+['"]react-icons\/md['"];?\n?/g, '');
  
  // Apply specific replacements
  for (const { from, to } of replacements) {
    content = content.replace(from, to);
  }
  
  // Remove any remaining Md... tags
  content = content.replace(/<Md[A-Za-z]+(\s+className=[^>]*?)?\s*\/?>(<\/Md[A-Za-z]+>)?/g, '');
  
  fs.writeFileSync(filePath, content);
  console.log('Cleaned icons in:', filePath);
};

// 1. Header.tsx
replaceInFile(path.join(__dirname, 'src/components/layout/Header.tsx'), [
  { from: /{isBgmPlaying \? <MdMusicNote[^>]*> : <MdMusicOff[^>]*>}/g, to: ' {isBgmPlaying ? "Music ON" : "Music OFF"} ' },
  { from: /{isMuted \? <MdVolumeOff[^>]*> : <MdVolumeUp[^>]*>}/g, to: ' {isMuted ? "Sound OFF" : "Sound ON"} ' },
  { from: /{theme === "dark" \? <MdLightMode[^>]*> : <MdDarkMode[^>]*>}/g, to: ' {theme === "dark" ? "Light Mode" : "Dark Mode"} ' },
  { from: /<MdVideogameAsset[^>]*>/g, to: '' },
  { from: /size="icon"/g, to: '' } // Remove icon sizing for buttons
]);

// 2. page.tsx
replaceInFile(path.join(__dirname, 'src/app/page.tsx'), []);

// 3. play/[id]/page.tsx
replaceInFile(path.join(__dirname, 'src/app/play/[id]/page.tsx'), [
  { from: /<MdArrowBack[^>]*>/g, to: '' },
  { from: /<MdArrowForward[^>]*>/g, to: '' },
  { from: /<MdPeople[^>]*>/g, to: '' },
  { from: /<MdFlashOn[^>]*>/g, to: '' },
  { from: /<MdAccessTime[^>]*>/g, to: '' },
]);

// 4. play/[id]/game/page.tsx
replaceInFile(path.join(__dirname, 'src/app/play/[id]/game/page.tsx'), [
  { from: /<MdRefresh[^>]*>/g, to: '' },
  { from: /<MdHome[^>]*>/g, to: '' },
  { from: /<MdEmojiEvents[^>]*>/g, to: '' },
  { from: /<MdSync[^>]*>/g, to: '"Swap"' },
  { from: /<MdCardGiftcard[^>]*>/g, to: '"Jackpot"' },
  { from: /<MdWarning[^>]*>/g, to: '"Bankrupt"' },
  { from: /<MdMonetizationOn[^>]*>/g, to: '"Steal"' },
  { from: /<MdCancel[^>]*>/g, to: '"Lose"' },
]);

// 5. create/page.tsx
replaceInFile(path.join(__dirname, 'src/app/create/page.tsx'), []);

// 6. game/[id]/page.tsx
replaceInFile(path.join(__dirname, 'src/app/game/[id]/page.tsx'), []);

// 7. dialog.tsx
replaceInFile(path.join(__dirname, 'src/components/ui/dialog.tsx'), [
  { from: /<MdClose[^>]*>/g, to: '<span className="text-sm font-bold">Close</span>' }
]);
