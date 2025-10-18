import { parse } from "csv-parse";
import fs from "node:fs";

export async function readCSV(pathFile) {
  const result = []; //Guardar todos os dados do CSV

  const parser = fs.createReadStream(pathFile).pipe(
    parse({
      //TRANSFORMA
      columns: true,
      skip_empty_lines: true,
      trim: true,
    })
  );

  for await (const data of parser) {
    result.push(data);
  }

  return result;
}
