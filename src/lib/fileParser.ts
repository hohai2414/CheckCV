import pdfParse from "pdf-parse";
import mammoth from "mammoth";

export async function parseFileBuffer(buffer: Buffer, mimeType: string, filename: string): Promise<string> {
  try {
    if (mimeType === "application/pdf" || filename.endsWith(".pdf")) {
      const data = await pdfParse(buffer);
      return data.text;
    } else if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
      filename.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } else if (mimeType === "text/plain" || filename.endsWith(".txt")) {
      return buffer.toString("utf-8");
    } else {
      throw new Error(\`Unsupported file type: \${mimeType} (\${filename})\`);
    }
  } catch (error: any) {
    console.error("Error parsing file:", filename, error);
    throw new Error(\`Failed to parse \${filename}: \${error.message}\`);
  }
}
