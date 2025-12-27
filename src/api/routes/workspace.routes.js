const express = require('express');
const router = express.Router();
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate);

// Workspace routes would be similar to project routes
router.get('/', (req, res) => res.json({ message: 'List workspaces' }));
router.post('/', (req, res) => res.json({ message: 'Create workspace' }));

module.exports = router;