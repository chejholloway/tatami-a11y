declare module '@angular/core' {
  export interface Type<T> extends Function {
    new (...args: any[]): T;
  }

  export const Directive: (metadata?: any) => ClassDecorator;
  export const Injectable: (metadata?: any) => ClassDecorator;
  export const Input: (alias?: string) => PropertyDecorator;

  export interface OnInit {
    ngOnInit(): void;
  }

  export interface OnDestroy {
    ngOnDestroy(): void;
  }

  export class ElementRef<T = any> {
    nativeElement: T;
  }

  export function inject<T>(token: Type<T>): T;
}
