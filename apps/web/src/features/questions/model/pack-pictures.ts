// Which supplied files are a pack's pictures (W45). The rule lives in packages/shared, where the
// content-publish function (W48) uses it too.

export {
  matchPackPictures,
  PACK_FILES_MAX,
  type PackPicture,
  type PictureMatch,
  type PictureProblem,
  type SuppliedFile,
} from '@ig-skool/shared';
