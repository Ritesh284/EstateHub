const express = require('express');
const {
  getFavourites,
  addFavourite,
  removeFavourite,
} = require('../controllers/favouriteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getFavourites);
router.post('/:propertyId', addFavourite);
router.delete('/:propertyId', removeFavourite);

module.exports = router;
