import { generateUploadUrl } from '../services/s3Service.js'

export const handler = async (event) => {
    try {
        // read req body
        const body = JSON.parse(event.body || "{}")
        console.log(body,"===========body")
        const { fileName, contentType } = body
        console.log(fileName, contentType,"===========fileName, contentType")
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
                body: JSON.stringify({
                    message: "fileName and contentType are required"
                })
            };
        }

        if (!validFileName.test(fileName)) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    message: "Invalid filename"
                })
            };
        }

        if (!allowedTypes.includes(contentType)) {
            return {
                statusCode: 400,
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
            headers: { "ContentType": "application/json" },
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
            body: JSON.stringify({
                message: "Unable to generate upload URL."
            })
        }
    }
}