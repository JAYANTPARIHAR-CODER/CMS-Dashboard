const fs = require('fs');
const path = require('path');
const glob = require('glob');
const translate = require('@iamtraction/google-translate');
const bing = require('bing-translate-api');

const BASE_DIRS = ['career', 'docs', 'faq', 'legal', 'resources', 'security', 'support'];
const LANGS = ['ar', 'de', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'ms', 'nl', 'pt', 'sv', 'th', 'zh', 'ru'];

// Helper to escape regex specials
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); 
}

const safeTranslate = async (text, target_lang) => {
    if (!text.trim()) return text;
    let langCode = target_lang;
    if (langCode === 'zh') langCode = 'zh-cn';
    if (langCode === 'ar') langCode = 'ar'; // just for clarity
    
    // Bing needs different codes occasionally (zh-Hans vs zh-cn)
    let bingLangCode = langCode;
    if (bingLangCode === 'zh-cn') bingLangCode = 'zh-Hans';
    
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const useGoogle = Math.random() > 0.5;
            if (useGoogle) {
                const res = await translate(text, { to: langCode });
                return res.text;
            } else {
                const res = await bing.translate(text, null, bingLangCode);
                return res.translation;
            }
        } catch (err) {
            // try the other immediately
            try {
                const res = await translate(text, { to: langCode });
                return res.text;
            } catch (err2) {
                await new Promise(r => setTimeout(r, (attempt + 1) * 1500));
            }
        }
    }
    return text;
};

const translateFile = async (src, tgt, target_lang) => {
    try {
        let content = fs.readFileSync(src, 'utf-8');
        
        // Find tags
        const tagRegex = /<([a-zA-Z0-9_-]+)([^>]*?)>/g;
        let match;
        const matches = [];
        while ((match = tagRegex.exec(content)) !== null) {
            matches.push({
                full: match[0],
                tag: match[1],
                attrs: match[2],
                index: match.index
            });
        }
        
        for (let i = matches.length - 1; i >= 0; i--) {
            let m = matches[i];
            let attrs = m.attrs;
            
            // Extract translatable attributes
            const targetAttrs = ['title', 'quote', 'content', 'author', 'closingStatement', 'phase'];
            for (let attr of targetAttrs) {
                const attrRegex = new RegExp(`(${attr}=['"])(.*?)(['"])`, 'g');
                let attrMatch;
                const attrMatches = [];
                while ((attrMatch = attrRegex.exec(attrs)) !== null) {
                    attrMatches.push(attrMatch);
                }
                
                for (let j = attrMatches.length - 1; j >= 0; j--) {
                    let am = attrMatches[j];
                    let prefix = am[1];
                    let val = am[2];
                    let suffix = am[3];
                    
                    if (val.trim()) {
                        let translated = await safeTranslate(val, target_lang);
                        let newAttr = prefix + translated + suffix;
                        attrs = attrs.substring(0, am.index) + newAttr + attrs.substring(am.index + am[0].length);
                    }
                }
            }
            
            let newTag = `<${m.tag}${attrs}>`;
            content = content.substring(0, m.index) + newTag + content.substring(m.index + m.full.length);
        }
        
        fs.mkdirSync(path.dirname(tgt), { recursive: true });
        fs.writeFileSync(tgt, content, 'utf-8');
        console.log(`Translated ${src} -> ${target_lang}`);
    } catch (e) {
        console.error(`Failed ${src} to ${target_lang}: ${e.message}`);
    }
};

const main = async () => {
    const tasks = [];
    for (let bdir of BASE_DIRS) {
        const srcDir = path.join('src/content', bdir);
        if (!fs.existsSync(srcDir)) continue;
        
        const files = glob.sync(`${srcDir}/**/*.mdx`);
        for (let file of files) {
            const relPath = path.relative(srcDir, file);
            for (let lang of LANGS) {
                const tgtPath = path.join('src/content', lang, bdir, relPath);
                if (!fs.existsSync(tgtPath)) {
                    tasks.push({ src: file, tgt: tgtPath, lang });
                }
            }
        }
    }
    
    console.log(`Total MDX translation tasks: ${tasks.length}`);
    
    // Process concurrently with max 30 concurrency
    const maxConcurrency = 30;
    let index = 0;
    
    const worker = async () => {
        while (index < tasks.length) {
            const task = tasks[index++];
            await translateFile(task.src, task.tgt, task.lang);
        }
    };
    
    const workers = [];
    for (let i = 0; i < maxConcurrency; i++) {
        workers.push(worker());
    }
    
    await Promise.all(workers);
    console.log('Finished MDX translation!');
};

main();
