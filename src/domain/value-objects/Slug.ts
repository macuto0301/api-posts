// Value Object Slug
// Responsabilidad: Encapsular y validar el slug de un post/categoría/tag
// Invariante: slug no vacío, formato válido
// Inputs: slug (string)
// Outputs: Slug válido o error

export class Slug {
	readonly value: string;

	constructor(slug: string) {
		if (!slug || slug.trim() === "") {
			throw new InvalidSlug('El slug es obligatorio');
		}
		// Validación de formato (solo minúsculas, guiones, sin espacios)
		if (!/^[a-z0-9-]+$/.test(slug)) {
			throw new InvalidSlug('Formato de slug inválido');
		}
		this.value = slug;
	}
}

export class InvalidSlug extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'InvalidSlug';
	}
}