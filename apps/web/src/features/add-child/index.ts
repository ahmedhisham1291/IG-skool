// "Add a child", used by a parent on their family page and by an admin on the People pages
// (docs/adr/0143): one form, one set of rules, one body for the Edge Functions. Each of the two
// features keeps its own words and its own server action.

export { AddChildDialog, type AddChildWords } from './components/add-child-dialog';
export {
  addChildFormSchema,
  childSchema,
  toKidFields,
  type AddChildForm,
  type ChildInput,
} from './model/schemas';
