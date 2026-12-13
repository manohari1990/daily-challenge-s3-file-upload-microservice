import { generateUploadUrl } from '../services/s3Service.js'

export const handler = async (event) => {
    const corsHeaders = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "http://localhost:5173",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST,OPTIONS"
    };
    try {
        // read req body
        const body = JSON.parse(event.body || "{}")
        const { fileName, contentType } = body
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "application/pdf"
        ];
        const validFileName = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,99}$/;

        // validate request
        if (!fileName || !contentType) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    message: "fileName and contentType are required"
                })
            };
        }

        if (!validFileName.test(fileName)) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    message: "Invalid filename"
                })
            };
        }

        if (!allowedTypes.includes(contentType)) {
            return {
                statusCode: 400,
                headers: corsHeaders,
                body: JSON.stringify({
                    message: "Unsupported file type"
                })
            };
        }

        // generate presigned url
        const { uploadUrl, key } = await generateUploadUrl(fileName, contentType)

        // return url to client
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({
                message: "Upload URL generated successfully!",
                uploadUrl,
                key
            })
        }

    } catch (error) {
        console.error("Upload URL generation failed", error)

        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({
                message: "Unable to generate upload URL."
            })
        }
    }
}