declare module "sanitize-html" {
  export interface IOptions {
    [key: string]: unknown;
  }

  export interface IDefaults {
    allowedTags: string[];
  }

  const sanitizeHtml: ((dirty: string, options?: IOptions) => string) & {
    defaults: IDefaults;
  };

  export default sanitizeHtml;
}
