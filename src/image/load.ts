import { access, readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { Jimp } from "jimp";
import { AtelierError } from "../errors.js";

const MAX_BYTES = 20 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;

export type LoadedImage = {
  source: string;
  width: number;
  height: number;
  data: Buffer;
};

function expandPath(input: string): string {
  if (input === "~") return homedir();
  if (input.startsWith("~/")) return resolve(homedir(), input.slice(2));
  if (input.startsWith("file://")) {
    try {
      return decodeURIComponent(new URL(input).pathname);
    } catch {
      throw new AtelierError(
        `这个本地地址我打不开：${input}。请改成普通文件路径，例如 ./cover.png。`,
      );
    }
  }
  return resolve(input);
}

function isHttpUrl(input: string): boolean {
  return /^https?:\/\//i.test(input);
}

async function readLocal(pathInput: string): Promise<Buffer> {
  const path = expandPath(pathInput);
  try {
    await access(path);
  } catch {
    throw new AtelierError(
      `找不到这张图：${pathInput}。请确认路径是否写对，或改用绝对路径。也可以换成一张能打开的 PNG / JPEG。`,
    );
  }

  const info = await stat(path);
  if (info.isDirectory()) {
    throw new AtelierError(
      `这是一个文件夹，不是图片：${pathInput}。请指向具体的 PNG、JPEG、GIF 或 BMP 文件。`,
    );
  }
  if (info.size > MAX_BYTES) {
    throw new AtelierError(
      `这张图太大了（超过 20 MB）。请先压缩，或裁一块有代表性的区域再试。`,
    );
  }
  return readFile(path);
}

async function readRemote(url: string): Promise<Buffer> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "User-Agent": "AtelierMCP/0.1" },
    });
    if (!response.ok) {
      throw new AtelierError(
        `这个地址打不开（HTTP ${response.status}）：${url}。请检查链接是否完整、是否需要登录，或先把图片存到本地再试。`,
      );
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("text/html")) {
      throw new AtelierError(
        `这个地址返回的是网页，不是图片：${url}。请换成图片的直链，或把图下载到本地后再给我路径。`,
      );
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_BYTES) {
      throw new AtelierError(
        `远程图片太大了（超过 20 MB）。请先压缩，或改用本地文件。`,
      );
    }
    if (buffer.byteLength === 0) {
      throw new AtelierError(
        `这个地址没有返回任何内容：${url}。请换一条能直接打开的图片链接。`,
      );
    }
    return buffer;
  } catch (error) {
    if (error instanceof AtelierError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new AtelierError(
        `这个地址等了太久还没打开：${url}。请检查网络，或先把图片存到本地再试。`,
      );
    }
    throw new AtelierError(
      `这个地址打不开：${url}。请检查链接是否完整、网络是否可用，或先把图片存到本地再试。`,
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function loadImage(source: string): Promise<LoadedImage> {
  const trimmed = source.trim();
  if (!trimmed) {
    throw new AtelierError(
      "还没有给我图片。请提供本地路径，或一条 http(s) 图片地址。",
    );
  }

  const bytes = isHttpUrl(trimmed) ? await readRemote(trimmed) : await readLocal(trimmed);

  try {
    const image = await Jimp.read(bytes);
    const data = Buffer.from(image.bitmap.data);
    return {
      source: trimmed,
      width: image.bitmap.width,
      height: image.bitmap.height,
      data,
    };
  } catch {
    throw new AtelierError(
      `这张图我解不开：${trimmed}。目前支持 PNG、JPEG、GIF、BMP。如果是 WebP 或 HEIC，请先转成 PNG 再试。`,
    );
  }
}
