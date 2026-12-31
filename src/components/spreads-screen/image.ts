/** Address of a file in public/images. It also works when the site is not at the root of the domain. */
export const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
