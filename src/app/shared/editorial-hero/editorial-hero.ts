import { ChangeDetectionStrategy, Component, input } from '@angular/core';

interface EditorialArtwork {
  readonly src: string;
  readonly mobileSrc?: string | undefined;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

@Component({
  selector: 'section[sanakaEditorialHero], header[sanakaEditorialHero]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sanaka-atmosphere-hero sanaka-atmosphere-hero--cinematic' },
  templateUrl: './editorial-hero.html',
  styles: 'picture { display: contents; }',
})
export class EditorialHero {
  readonly image = input.required<EditorialArtwork | null>();
}
