// Imagens importadas pelo Vite (funcionam em qualquer hospedagem e podem ser embutidas no HTML).
const culturaMods = import.meta.glob("./cultura/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const logoMods = import.meta.glob("./logos/*.png", { eager: true, import: "default" }) as Record<string, string>;

export const culturaImg = (id: string): string | undefined => culturaMods[`./cultura/${id}.jpg`];
export const logo = (name: string): string | undefined => logoMods[`./logos/${name}.png`];
