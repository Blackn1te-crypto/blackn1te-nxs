const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const axios = require('axios');

async function vvCommand(sock, from, msg) {
    const loadEmojis = ['⏳', '🔓', '👁️'];
    for (const emoji of loadEmojis) {
        await sock.sendMessage(from, { react: { text: emoji, key: msg.key } }).catch(() => {});
    }

    // Support both direct quotes and extended text quotes
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage || msg.message?.imageMessage?.contextInfo?.quotedMessage || msg.message?.videoMessage?.contextInfo?.quotedMessage;
    
    if (!quoted) return await sock.sendMessage(from, { text: "❌ Please reply to a View-Once message." }, { quoted: msg });

    const viewOnce = quoted.viewOnceMessageV2 || quoted.viewOnceMessage;
    const message = viewOnce ? viewOnce.message : quoted;
    let vType = Object.keys(message)[0];

    if (['imageMessage', 'videoMessage', 'audioMessage'].includes(vType)) {
        try {
            // --- PRIMARY ATTEMPT (Baileys Stream) ---
            const stream = await downloadContentFromMessage(message[vType], vType.replace('Message', ''));
            let buffer = Buffer.from([]);
            for await (const chunk of stream) {
                buffer = Buffer.concat([buffer, chunk]);
            }
            
            if (buffer.length === 0) throw new Error("Empty buffer");

            if (vType === 'imageMessage') await sock.sendMessage(from, { image: buffer, caption: "✅ View-Once Image Downloaded" }, { quoted: msg });
            else if (vType === 'videoMessage') await sock.sendMessage(from, { video: buffer, caption: "✅ View-Once Video Downloaded" }, { quoted: msg });
            else if (vType === 'audioMessage') await sock.sendMessage(from, { audio: buffer, mimetype: 'audio/mp4' }, { quoted: msg });

        } catch (e) {
            // --- REAL FALLBACK (Direct URL via Axios) ---
            try {
                const mediaUrl = message[vType].url;
                if (!mediaUrl) throw new Error("No direct URL found");

                const response = await axios.get(mediaUrl, { 
                    responseType: 'arraybuffer',
                    headers: { 'User-Agent': 'Mozilla/5.0' } 
                });
                const fallbackBuffer = Buffer.from(response.data, 'binary');

                if (vType === 'imageMessage') await sock.sendMessage(from, { image: fallbackBuffer, caption: "✅ View-Once Image (Fallback)" }, { quoted: msg });
                else if (vType === 'videoMessage') await sock.sendMessage(from, { video: fallbackBuffer, caption: "✅ View-Once Video (Fallback)" }, { quoted: msg });
                else if (vType === 'audioMessage') await sock.sendMessage(from, { audio: fallbackBuffer, mimetype: 'audio/mp4' }, { quoted: msg });

            } catch (fallbackErr) {
                await sock.sendMessage(from, { text: "❌ Failed to download View-Once media. The media might have expired." }, { quoted: msg });
            }
        }
    } else {
        await sock.sendMessage(from, { text: "❌ Not a View-Once media message." }, { quoted: msg });
    }
}

module.exports = vvCommand;
