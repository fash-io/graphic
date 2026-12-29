import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const region = process.env.AWS_REGION ?? "us-east-2";
const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
const bucket = process.env.S3_BUCKET;

function requireStorage() {
  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error("Neon S3 storage environment is incomplete.");
  }
  return { endpoint, accessKeyId, secretAccessKey, bucket };
}

function client() {
  const storage = requireStorage();
  return {
    storage,
    s3: new S3Client({
      endpoint: storage.endpoint,
      region,
      credentials: {
        accessKeyId: storage.accessKeyId,
        secretAccessKey: storage.secretAccessKey,
      },
      forcePathStyle: true,
      maxAttempts: 3,
    }),
  };
}

export async function putObject(pathname: string, body: Buffer, contentType: string) {
  const { s3, storage } = client();
  await s3.send(
    new PutObjectCommand({
      Bucket: storage.bucket,
      Key: pathname,
      Body: body,
      ContentType: contentType,
      ContentLength: body.length,
    }),
  );
}

export async function headObject(pathname: string) {
  const { s3, storage } = client();
  const result = await s3.send(
    new HeadObjectCommand({ Bucket: storage.bucket, Key: pathname }),
  );
  return {
    size: result.ContentLength ?? 0,
    contentType: result.ContentType ?? "",
  };
}

export async function deleteObject(pathname: string) {
  const { s3, storage } = client();
  await s3.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key: pathname }));
}

export async function getObject(pathname: string) {
  const { s3, storage } = client();
  const result = await s3.send(
    new GetObjectCommand({ Bucket: storage.bucket, Key: pathname }),
  );
  return {
    body: result.Body,
    contentType: result.ContentType ?? "application/octet-stream",
  };
}
