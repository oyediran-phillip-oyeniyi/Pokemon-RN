export interface IPokemonData {
  name: string;
  image: string;
  types: {
    type: {
      name: string;
      url: string;
    };
  }[];
}
