const router = require('express').Router();
const Skill = require('../models/Skill');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ createdAt: -1 });
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, category, desc, hours, emoji, ownerName, initials } = req.body;
    const newSkill = new Skill({
      name, category, desc, hours, emoji, ownerName, initials, owner: req.user.id
    });
    const savedSkill = await newSkill.save();
    res.status(201).json(savedSkill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill entry not found.' });

    if (skill.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. Ownership mismatch.' });
    }

    const updatedSkill = await Skill.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedSkill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: 'Skill entry not found.' });

    if (skill.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. Ownership mismatch.' });
    }

    await Skill.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Skill listing cleared from database.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;