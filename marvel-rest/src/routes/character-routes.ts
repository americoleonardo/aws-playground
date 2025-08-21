import { Router } from 'express';
import { CharacterController } from '../controllers/character-controller';

const router = Router();
const characterController = new CharacterController();

router.get('/characters/v1/characters', characterController.getAllCharacters);
router.post('/characters/v1/characters', characterController.createCharacter);
router.get('/characters/v1/character/:id/details', characterController.getCharacterById);

export { router as characterRoutes };