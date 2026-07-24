export const buildPrompt = (
  title: string,
  style: string,
  colorScheme: string
) => {
  return `
Create a professional YouTube thumbnail.

Title: ${title}

Style: ${style}

Color Scheme: ${colorScheme}

Requirements:
- High CTR
- Modern design
- Bold typography
- YouTube optimized
- 16:9 ratio
- Ultra realistic
- Sharp details
`;
};