import { moduleMetadata, componentWrapperDecorator, type Preview } from '@storybook/angular-vite';
import { CatalogGuide } from '../storybook/catalog-guide';

const preview: Preview = {
  decorators: [
    moduleMetadata({ imports: [CatalogGuide] }),
    (story, ctx) =>
      ctx.viewMode === 'docs'
        ? story()
        : componentWrapperDecorator(CatalogGuide, {
            storyId: ctx.id,
            fullscreen: ctx.args['fullPage'] === true,
          })(story, ctx),
  ],
  parameters: {
    layout: 'padded',
  },
};

export default preview;
