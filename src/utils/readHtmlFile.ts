import fs from "fs";
import path from "path";

// Read HTML file
const readHTMLFile = (fileName: string): string => {
    try
    {
        // Get HTML template
        const html = fs.readFileSync(path.resolve(__dirname, `../../public/templates/${fileName}`), "utf-8");
        return String(html);
    }
    catch(error)
    {
        console.log(`Failed to read ${fileName} file: ${error instanceof Error ? error.message : error}`);
        throw error;
    }
};

export default readHTMLFile;