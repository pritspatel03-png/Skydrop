import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/rbac.js';
import { AppError } from '../../lib/errors.js';
import { assistantInput, assistantMessage, replyAudio } from '../../services/assistant.js';

export const assistantRouter = Router();
// 30 s of m4a is well under 2 MB; the ML service checks the real length.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 4 } }).single('audio');

assistantRouter.post('/assistant/message', requireAuth, requireRoles('customer'), (req, res, next) => {
  upload(req, res, async (failed: unknown) => {
    try {
      if (failed) throw new AppError(413, 'AUDIO_TOO_LONG', 'Voice messages can be up to 30 seconds');
      const input = assistantInput.safeParse(req.body);
      if (!input.success || (!input.data.text && !req.file))
        throw new AppError(422, 'EMPTY_MESSAGE', 'Send a message or a recording');
      res.json(await assistantMessage(req.user!.id, input.data, req.file?.buffer));
    } catch (err) {
      next(err);
    }
  });
});

assistantRouter.get('/assistant/audio/:token', async (req, res, next) => {
  try {
    const audio = await replyAudio(req.params.token);
    if (!audio) throw new AppError(404, 'NOT_FOUND', 'That reply has expired');
    res.type(audio.mime).send(audio.body);
  } catch (err) {
    next(err);
  }
});
