import { reflectComponentType } from '@angular/core';
import { moduleMetadata, componentWrapperDecorator, type Preview } from '@storybook/angular-vite';
import { CatalogGuide } from '../storybook/catalog-guide';

const preview: Preview = {
  decorators: [
    moduleMetadata({ imports: [CatalogGuide] }),
    (story, ctx) => {
      if (ctx.viewMode === 'docs') return story();
      const component = reflectComponentType(ctx.parameters['copyComponent'] ?? ctx.component);
      if (!component) throw new Error('Componente Angular ausente em ' + ctx.id);
      const values = Object.fromEntries(
        component.inputs
          .map(({ templateName }) => [templateName, ctx.args[templateName]])
          .filter(([, value]) => value !== undefined),
      );
      return componentWrapperDecorator(CatalogGuide, {
        storyId: ctx.id,
        fullscreen: ctx.args['fullPage'] === true,
        bindings: values,
        elementName: component.selector,
      })(story, ctx);
    },
  ],
  parameters: { layout: 'padded' },
};
export default preview;
