// Policy PostPolicy
// Responsabilidad: Define reglas de acceso para posts
// Inputs: user, acción
// Outputs: boolean, error de autorización

export class UnauthorizedAction extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'UnauthorizedAction';
	}
}

export class PostPolicy {
	// Ejemplo: solo usuarios autenticados pueden crear posts
	static canCreate(user: { id: number; role: string }): boolean {
		// Solo usuarios autenticados (user.id existe)
		if (!user || !user.id) {
			return false;
		}
		// Si hay reglas de rol, se pueden agregar aquí
		return true;
	}
}