import { S3Client, PutObjectCommand} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto'

const s3client =  new S3Client({
    region: process.env.AWS_REGION
})

export const generateUploadUrl = async( fileName, contentType ) => {

    const uniqueFileName = `${randomUUID()}-${fileName}`
    
    const command = new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: `uploads/${uniqueFileName}`,
        ContentType: contentType
    });

    const uploadUrl = await getSignedUrl(s3client, command,{ expiresIn: 300 });
    return {
        uploadUrl,
        key: `uploads/${uniqueFileName}`
    }

}


