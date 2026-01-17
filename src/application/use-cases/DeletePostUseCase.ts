import { DeletePostRequestDTO } from '../dto/request/DeletePostRequestDTO';
import { DeletePostResponseDTO } from '../dto/response/DeletePostResponseDTO';
import { PostRepository } from '../../domain/ports/PostRepository';
import { AuthorizationPolicy } from '../../domain/ports/AuthorizationPolicy';
import { PostNotFound } from '../../domain/errors/PostNotFound';
import { UnauthorizedAction } from '../../domain/errors/UnauthorizedAction';

export class DeletePostUseCase {
	constructor(
		private readonly postRepository: PostRepository,
		private readonly authorizationPolicy: AuthorizationPolicy
	) {}

	async execute(request: DeletePostRequestDTO, user: { id: number; role: string; name: string }): Promise<DeletePostResponseDTO> {
		// Validar existencia del post
		if (!this.postRepository.getById) {
			throw new Error('getById no implementado');
		}
		const post = await this.postRepository.getById(request.id);
		if (!post) {
			throw new PostNotFound('Post no encontrado');
		}

		// Validar permisos
		if (!this.authorizationPolicy.canDeleteTag || !this.authorizationPolicy.canDeleteTag(user, post)) {
			throw new UnauthorizedAction('No tienes permisos para eliminar este post');
		}

		// Eliminar post del repositorio
		if (!this.postRepository.delete) {
			throw new Error('Delete post no implementado');
		}
		const deleted = await this.postRepository.delete(request.id);
		if (!deleted) {
			throw new PostNotFound('No se pudo eliminar el post');
		}

		return { success: true };
	}
}