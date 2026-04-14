import { NextResponse } from "next/server";
import ImageKit from "imagekit";

export async function GET() {
  try {
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const urlEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

    if (!publicKey || !privateKey || !urlEndpoint) {
      return NextResponse.json({ error: "Missing ImageKit configuration" }, { status: 500 });
    }

    const imagekit = new ImageKit({ publicKey, privateKey, urlEndpoint });
    const auth = imagekit.getAuthenticationParameters();
    return NextResponse.json(auth);
  } catch (error: any) {
    console.error("ImageKit Auth API Error:", error);
    return NextResponse.json({ 
      error: "Failed to get auth params", 
      details: error?.message || String(error) 
    }, { status: 500 });
  }
}
