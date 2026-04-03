import { v4 as uuidv4 } from "uuid";

export const generateUUID = (prefix: string) => {
  const id = uuidv4().replace(/[-_]/g, ""); // remove - and _
  return `${prefix}_${id}`;
};



