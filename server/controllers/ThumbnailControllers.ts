import { Request, Response } from "express";
import Thumbnail from "../models/Thumbnail.js";
import {v2 as cloudinary} from 'cloudinary'
import ai from "../configs/gemini.js"
// import together from "../configs/together.js";
import { GenerateContentConfig, HarmBlockThreshold, HarmCategory } from "@google/genai";
import path from "node:path";
import * as fs from "fs";



   const stylePrompts = {
  'Bold & Graphic': 'eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style',
  'Tech/Futuristic': 'futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber tech aesthetic, sharp lighting, high-tech atmosphere',
  'Minimalist': 'minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point',
  'Photorealistic': 'photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field',
  'Illustrative': 'illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style',
}


const colorSchemeDescriptions = {
  vibrant: 'vibrant and energetic colors, high saturation, best contrasts, eye-catching palette',
  sunset: 'warm sunset tones, orange, pink and purple hues, soft gradients, cinematic glow',
  forest: 'natural green tones, earthy colors, calm and organic palette, fresh atmosphere',
  neon: 'neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow',
  purple: 'purple-dominant color palette, magenta and violet tones, modern and stylish mood',
  monochrome: 'black and white color scheme, high contrast, dramatic lighting, timeless aesthetic',
  ocean: 'cool blue and teal tones, aquatic color palette, fresh and clean atmosphere',
  pastel: 'soft pastel colors, low saturation, gentle tones, cute and friendly aesthetic',

}

export const generateThumbnail = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = req.session;
    if(!userId)
    {
      return res.status(401).json({
        success:false,
        message:"please login first."
      });
        }

    const {
      title,
      prompt: user_prompt,
      style,
      aspect_ratio,
      color_scheme,
      text_overlay,
    } = req.body;

    console.log("Session:", req.session);
    console.log("User ID:", req.session.userId);
    const thumbnail = await Thumbnail.create({
      userId,
      title,
      prompt_used: user_prompt,
      user_prompt,
      style,
      aspect_ratio,
      color_scheme,
      text_overlay,
      isGenerating: true,
    });

    const model = 'gemini-3-pro-image-preview'

    const generationConfig: GenerateContentConfig ={
      // maxOutputTokens:32768,
      // temperature:1,
      // topP:0.95,
      responseModalities:['IMAGE'],
      imageConfig:{
        aspectRatio:'16:9',
        imageSize:'1K'
      },
    }

    let prompt = `Create a ${stylePrompts[style as keyof typeof stylePrompts]} thumbnail for "${title}". `;

    if (color_scheme) {
      prompt += `Use ${colorSchemeDescriptions[color_scheme as keyof typeof colorSchemeDescriptions]}color scheme. `;
    }

    if (user_prompt) {
      prompt += `Additional details: ${user_prompt}. `;
    }

    if (text_overlay) {
      prompt += `Add large readable text: "${text_overlay}". `;
    }
    if (aspect_ratio) {
  prompt += `Aspect ratio: ${aspect_ratio}. `;
}

    prompt +=`The thumbnail should be ${aspect_ratio}, visually stunning, and designed to maximize click-through rate. Make it bold, professional, and impossible to ignore.`;

    console.log("Using model:", model);
    const finalPrompt = prompt;
  const response: any= await ai.models.generateContent({
    model,
    contents:[ prompt],
    config:generationConfig
  });

  if(!response?.candidates?.[0]?.content?.parts)
  {
    throw new Error('unexpected response')
  }

const parts =
  response.candidates?.[0]?.content?.parts || [];

// let imageBase64 = null;
// let mimeType = "image/png";

let finalBuffer : Buffer | null = null;
for (const part of parts) {
  if (part.inlineData) {
    finalBuffer = Buffer.from(part.inlineData.data,'base64')

    // imageBase64 = part.inlineData.data;
    // mimeType = part.inlineData.mimeType || "image/png";
    break;
  }
}

const filename = `final-output-${Date.now()}.png`;
const filePath = path.join('images',filename);

                                    
// if (!imageBase64) {
//   console.log(JSON.stringify(response, null, 2));
//   throw new Error("Gemini did not return an image");
// }

fs.mkdirSync('images',{recursive:true});
fs.writeFileSync(filePath, finalBuffer!);



// STEP 1 : Improve prompt using Gemini

// const improvePrompt = `
// Create an optimized prompt for an AI image generator.

// Title:
// ${title}

// Style:
// ${style}

// Color Scheme:
// ${color_scheme}

// Aspect Ratio:
// ${aspect_ratio}

// Overlay Text:
// ${text_overlay}

// Additional Instructions:
// ${user_prompt}

// Return only the final prompt.
// `;

// const geminiResponse = await ai.models.generateContent({
//   model: "gemini-flash-latest",
//   contents: improvePrompt,
// });

// const finalPrompt =
//   geminiResponse.text?.trim() || improvePrompt;

// console.log(finalPrompt);

// // STEP 2 : Generate Image using FLUX

// const imageResponse = await together.images.generate({
//   model: "black-forest-labs/FLUX.1-schnell-Free",
//   prompt: finalPrompt,
//   width: 1280,
//   height: 720,
//   steps: 4,
//   response_format: "url",
//   output_format: "png",
// });

// console.log("Together Response:", imageResponse);

// // STEP 3 : Download image

// const imageUrl = imageResponse.data?.[0]?.url;

// if (!imageUrl) {
//   throw new Error("Image generation failed.");
// }

// const image = await fetch(imageUrl);

// const arrayBuffer = await image.arrayBuffer();

// const buffer = Buffer.from(arrayBuffer);

// // STEP 4 : Save locally

// const filename = `thumbnail-${Date.now()}.png`;

// const filePath = path.join("images", filename);

// fs.mkdirSync("images", { recursive: true });

// fs.writeFileSync(filePath, buffer);




const uploadResult = await cloudinary.uploader.upload(
  filePath,
  { resource_type: 'image' }
);

    thumbnail.image_url = uploadResult.secure_url;
    thumbnail.prompt_used = finalPrompt;
    thumbnail.isGenerating = false;
    await thumbnail.save();

    const responseJson = {
      success: true,
      message: "Thumbnail generated successfully",
      thumbnail,
    };

    // remove local file
    try { fs.unlinkSync(filePath); } catch(e) {}

    return res.json(responseJson);
  } catch (error: any) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
 
// Controllers For thumbnail Deletion
export const deleteThumbnail = async (req: Request, res:Response) => {
    try {
         const { id} = req.params;
         const{userId} = req.session;

         await Thumbnail.findOneAndDelete({
  _id: id,
  userId
});


         res.json({message: 'thumbnail deleted successfully'});
    }
     catch(error: any) {
        console.log(error);
        res.status(500).json({message: error.message});
     }
}


export const getThumbnailById = async (
  req: Request,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { userId } = req.session;

    await Thumbnail.findByIdAndDelete({_id:id,userId})
    const thumbnail = await Thumbnail.findOne({
      _id: id,
      userId,
    });

    if (!thumbnail) {
      return res.status(404).json({
        success: false,
        message: "Thumbnail not found",
      });
    }

    res.json({message:'Thumbnail deleted successfully'});
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserThumbnails = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = req.session;

    const thumbnails = await Thumbnail.find({ userId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      thumbnails,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};