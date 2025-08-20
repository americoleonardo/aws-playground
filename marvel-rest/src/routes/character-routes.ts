import { Router } from 'express';
import { CharacterController } from '../controllers/character-controller';

console.log('Loading character routes...');

const router = Router();
const characterController = new CharacterController();

router.get('/test', (req, res) => {
  res.json({ message: 'Test route working!' });
});

console.log('Registering route: GET /characters/v1/characters');
router.get('/characters/v1/characters', characterController.getAllCharacters);

console.log('Registering route: POST /characters/v1/characters');
router.post('/characters/v1/characters', characterController.createCharacter);

console.log('Registering route: GET /characters/v1/character/:alias/details');
router.get('/characters/v1/character/:alias/details', characterController.getCharacterByAlias);

console.log('Registering route: GET /teams/v1/team/:teamName/details');
router.get('/teams/v1/team/:teamName/details', characterController.getCharactersByTeam);

console.log('Registering route: GET /powers/v1/power/:powerName/details');
router.get('/powers/v1/power/:powerName/details', characterController.getCharactersByPower);

console.log('Registering route: GET /creators/v1/creator/:creatorName/details');
router.get('/creators/v1/creator/:creatorName/details', characterController.getCharactersByCreator);

export { router as characterRoutes };