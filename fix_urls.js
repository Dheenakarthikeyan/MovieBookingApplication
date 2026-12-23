const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
    fs.readdirSync(dir).forEach(file => {
        const dirFile = path.join(dir, file);
        if (fs.statSync(dirFile).isDirectory()) {
            filelist = walkSync(dirFile, filelist);
        } else if (dirFile.endsWith('.jsx')) {
            filelist.push(dirFile);
        }
    });
    return filelist;
};

const files = walkSync('c:/Users/dheen/Downloads/booking-main/frontend/src');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // 1. Fix the escaped \${import.meta.env...
    if (content.includes('\\${import.meta.env')) {
        content = content.replace(/\\\$\{import\.meta\.env\.VITE_API_BASE_URL\}/g, '${import.meta.env.VITE_API_BASE_URL}');
        changed = true;
    }

    // 2. Fix the duplicated base URL in useFetchDetails hooks
    // e.g. useFetchDetails(`${import.meta.env.VITE_API_BASE_URL}/movies/${id}`)
    // => useFetchDetails(`/movies/${id}`)
    if (content.match(/useFetchDetails\(\s*`\$\{import\.meta\.env\.VITE_API_BASE_URL\}(.*?)`\s*\)/s)) {
        content = content.replace(/useFetchDetails\(\s*`\$\{import\.meta\.env\.VITE_API_BASE_URL\}(.*?)`\s*\)/g, 'useFetchDetails(`$1`)');
        changed = true;
    }

    // Same for useFetch
    if (content.match(/useFetch\(\s*`\$\{import\.meta\.env\.VITE_API_BASE_URL\}(.*?)`\s*\)/s)) {
        content = content.replace(/useFetch\(\s*`\$\{import\.meta\.env\.VITE_API_BASE_URL\}(.*?)`\s*\)/g, 'useFetch(`$1`)');
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(file, content);
    }
});
console.log('Fixed URLs successfully.');
