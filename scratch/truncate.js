const fs = require('fs');
const path = 'c:/Users/Prachi/Desktop/PROJECTS/SoulZen-MentalHealthCompanion - Copy - Copy - Copy - Copy/html/community.html';

const content = fs.readFileSync(path, 'utf8');
const startMarker = '<!-- Enhanced Community Platform JavaScript -->';
const endMarker = '</body>';

const startIndex = content.indexOf(startMarker);
const endIndex = content.lastIndexOf(endMarker);

if (startIndex !== -1 && endIndex !== -1) {
  const newContent = content.substring(0, startIndex + startMarker.length) + 
    '\n  <script src="../scripts/community.js"></script>\n' + 
    content.substring(endIndex);
  
  fs.writeFileSync(path, newContent);
  console.log('Successfully updated community.html');
} else {
  console.error('Markers not found');
}
