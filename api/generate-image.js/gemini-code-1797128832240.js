export default async function handler(req, res) {
     if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
     const { promptText, ratio, uploadedImage } = req.body;
     const parts = [{ text: promptText }];
     if (uploadedImage?.base64 && uploadedImage?.mimeType) {
       parts.push({ inlineData: { mimeType: uploadedImage.mimeType, data: uploadedImage.base64 } });
     }
     const response = await fetch(
       `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${process.env.GEMINI_API_KEY}`,
       {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           contents: [{ role: 'user', parts }],
           generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ratio || '1:1' } }
         })
       }
     );
     const data = await response.json();
     const imgPart = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
     const imageUrl = imgPart ? `data:${imgPart.inlineData.mimeType || 'image/png'};base64,${imgPart.inlineData.data}` : '';
     res.status(200).json({ imageUrl });
   }