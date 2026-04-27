import axios from 'axios';
import * as cheerio from 'cheerio';

interface ExtractionResult {
  title?: string;
  content: string;
  platform: string;
}

const COMMON_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  'Cache-Control': 'no-cache',
  'Pragma': 'no-cache',
  'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
  'Sec-Ch-Ua-Mobile': '?0',
  'Sec-Ch-Ua-Platform': '"Windows"'
};

const BOT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'Accept': '*/*',
  'Accept-Encoding': 'gzip, deflate, br'
};

export async function extractFromUrl(url: string): Promise<ExtractionResult> {
  const result: ExtractionResult = { content: '', platform: 'unknown' };

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  try {
    // Determine platform
    if (url.includes('v.douyin.com') || url.includes('douyin.com')) {
      result.platform = 'douyin';
      await extractDouyin(url, result);
    } else if (url.includes('b23.tv') || url.includes('bilibili.com')) {
      result.platform = 'bilibili';
      await extractBilibili(url, result);
    } else if (url.includes('xhslink.com') || url.includes('xiaohongshu.com')) {
      result.platform = 'xiaohongshu';
      await extractXiaohongshu(url, result);
    } else if (url.includes('kuaishou.com') || url.includes('v.kuaishou.com')) {
      result.platform = 'kuaishou';
      await extractKuaishou(url, result);
    } else if (url.includes('zhihu.com')) {
      result.platform = 'zhihu';
      await extractZhihu(url, result);
    } else {
      result.platform = 'generic';
      await extractGeneric(url, result);
    }
  } catch (error: any) {
    console.error(`Error extracting from ${url}:`, error.message);
    // Fallback to generic fetch with bot headers if specific fails, but we don't overwrite if we already have partial
    if (!result.content) {
      try {
        await extractGeneric(url, result, true);
      } catch (fallbackError: any) {
        console.error(`Fallback generic extraction failed:`, fallbackError.message);
        // Do not throw, return whatever was collected
      }
    }
  }

  // If extraction still failed to get content, return what we have (might just be generic title)
  return result;
}

async function fetchWithRedirects(url: string, useBot: boolean = false) {
  // Axios automatically follows redirects in Node.js
  return await axios.get(url, {
    headers: useBot ? BOT_HEADERS : COMMON_HEADERS,
    timeout: 10000,
  });
}

// Douyin specific extractor
async function extractDouyin(url: string, result: ExtractionResult) {
  const response = await fetchWithRedirects(url);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim() || '抖音视频';
  
  // Try to find the SSR data
  const renderDataStr = $('#RENDER_DATA').html();
  if (renderDataStr) {
    try {
      const renderData = JSON.parse(decodeURIComponent(renderDataStr));
      const awemeDetails = findDeepVal(renderData, 'aweme_detail');
      if (awemeDetails && awemeDetails.desc) {
         result.content = awemeDetails.desc;
         return;
      }
    } catch (e) {
      console.error("Failed to parse Douyin RENDER_DATA", e);
    }
  }

  // Fallback to generic script search
  result.content = $('meta[name="description"]').attr('content') || '';
}

// Bilibili specific extractor
async function extractBilibili(url: string, result: ExtractionResult) {
  const response = await fetchWithRedirects(url);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim().replace('_哔哩哔哩_bilibili', '') || 'B站视频';
  
  // Look for window.__INITIAL_STATE__
  const scriptTags = $('script').toArray();
  for (const tag of scriptTags) {
    const content = $(tag).html() || '';
    if (content.includes('window.__INITIAL_STATE__=')) {
      try {
        const stateStr = content.split('window.__INITIAL_STATE__=')[1].split(';(function()')[0];
        const state = JSON.parse(stateStr);
        // Extract desc from videoData
        if (state.videoData && state.videoData.desc) {
          result.content = state.videoData.desc;
          if (state.videoData.dynamic) {
             result.content += "\n\n" + state.videoData.dynamic;
          }
          return;
        }
      } catch (e) {
        console.error("Failed to parse Bilibili INITIAL_STATE", e);
      }
    }
  }
  
  // Try HTML structure
  result.content = $('.video-desc').text().trim() || $('meta[itemprop="description"]').attr('content') || $('meta[name="description"]').attr('content') || '';
}

// Xiaohongshu specific extractor
async function extractXiaohongshu(url: string, result: ExtractionResult) {
  const response = await fetchWithRedirects(url);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim() || '小红书笔记';
  
  // Extract state
  const scriptTags = $('script').toArray();
  for (const tag of scriptTags) {
    const content = $(tag).html() || '';
    if (content.includes('window.__INITIAL_STATE__=')) {
      try {
        // More robust parsing for XHS
        const stateStr = content.split('window.__INITIAL_STATE__=')[1].replace(/</g, '\\u003c');
        // Very basic extraction because executing JS string is risky
        const match = stateStr.match(/"desc":"(.*?)"/);
        if (match && match[1]) {
           // Provide decoded unicode
           result.content = unescape(match[1].replace(/\\\\u/g, '%u'));
           return;
        }
      } catch (e) {
         console.error("Failed to parse XHS INITIAL_STATE", e);
      }
    }
  }

  // Fallback metadata search
  result.content = $('meta[name="description"]').attr('content') || '';
}

// Kuaishou specific extractor
async function extractKuaishou(url: string, result: ExtractionResult) {
  const response = await fetchWithRedirects(url);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim() || '快手视频';
  result.content = $('.video-info .caption').text().trim() || $('meta[name="description"]').attr('content') || '';
}

// Zhihu specific extractor
async function extractZhihu(url: string, result: ExtractionResult) {
  // Zhihu often blocks non-bot requests, so we use bot headers by default
  const response = await fetchWithRedirects(url, true);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim() || '知乎';
  result.content = $('.RichText.ztext.Post-RichText').text().trim() 
    || $('.RichText.ztext').text().trim() 
    || $('meta[name="description"]').attr('content') 
    || '';
}

// Generic fallback that uses Cheerio to strip HTML
async function extractGeneric(url: string, result: ExtractionResult, useBot: boolean = false) {
  const response = await fetchWithRedirects(url, useBot);
  const html = response.data;
  const $ = cheerio.load(html);
  
  result.title = $('title').text().trim() || '未知网页';
  
  // Remove scripts, styles, logic
  $('script, style, noscript, nav, footer, header').remove();
  
  // Try to find article content
  let text = $('article').text() || $('.content').text() || $('main').text();
  if (text.length < 50) {
     text = $('body').text();
  }
  
  // Clean up whitespace
  result.content = text.replace(/\s+/g, ' ').trim().substring(0, 5000); // Take first 5000 chars
}

// Helper to find a key deep in a JSON object
function findDeepVal(obj: any, keyMatch: string): any {
  if (!obj || typeof obj !== 'object') return null;
  if (obj[keyMatch]) return obj[keyMatch];
  
  for (const key of Object.keys(obj)) {
    const found = findDeepVal(obj[key], keyMatch);
    if (found) return found;
  }
  return null;
}
