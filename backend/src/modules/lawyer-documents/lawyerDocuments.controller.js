const service = require('./lawyerDocuments.service');
const ApiResponse = require('../../common/responses/ApiResponse');
const { getFileUrl } = require('../../middlewares/upload');

class LawyerDocumentsController {
  async list(req, res, next) {
    try { return ApiResponse.success(res, { data: await service.getDocuments(req.user.id) }); } catch (e) { next(e); }
  }

  async upload(req, res, next) {
    try {
      const fileUrl = req.file ? getFileUrl(req.file.path) : req.body.fileUrl;
      const doc = await service.addDocument(req.user.id, {
        documentType: req.body.documentType,
        fileUrl,
        fileName: req.file?.originalname || req.body.fileName,
        fileSize: req.file?.size || req.body.fileSize,
        mimeType: req.file?.mimetype || req.body.mimeType,
        notes: req.body.notes,
      });
      return ApiResponse.created(res, { data: doc, message: 'Document uploaded' });
    } catch (e) { next(e); }
  }

  async delete(req, res, next) {
    try { await service.deleteDocument(req.user.id, req.params.id); return ApiResponse.success(res, { message: 'Document deleted' }); } catch (e) { next(e); }
  }
}

module.exports = new LawyerDocumentsController();

