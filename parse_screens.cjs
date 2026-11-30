const fs = require('fs');
const content = fs.readFileSync('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/.user_uploaded/media_1794107493576_0e020706.html', 'utf8');

// Find all screens in SCREENS array
const screensMatch = content.match(/const SCREENS=\[([\s\S]*?)\];/);
if (screensMatch) {
  const screensCode = screensMatch[1];
  const ids = Array.from(screensCode.matchAll(/id:'([^']+)'/g)).map(m => m[1]);
  console.log('Total SCREENS count:', ids.length);
  console.log('First 25 screens:', ids.slice(0, 25));
  console.log('Screens with splash, skeleton, chat, welcome:', ids.filter(id => id.includes('splash') || id.includes('skel') || id.includes('chat') || id.includes('welcome') || id.includes('login') || id.includes('empty')));
}

// Find GROUPS
const groupsMatch = content.match(/const GROUPS=\[([\s\S]*?)\];/);
if (groupsMatch) {
  console.log('GROUPS snippet:', groupsMatch[1].substring(0, 500));
}
