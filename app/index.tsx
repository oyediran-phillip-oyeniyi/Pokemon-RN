import { IPokemonData } from "@/interface";
import { colorsByType } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function Index() {
  const dimension = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [state, setState] = useState({
    pokemonList: [] as IPokemonData[],
    searchValue: "" as string,
    loading: false as boolean,
    error: null as null | string,
  });

  const displayedList = state.pokemonList.filter((item) =>
    item.name.toLowerCase().includes(state.searchValue.trim().toLowerCase()),
  );

  const fetchPokemons = async () => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
      }));
      const response = await fetch(
        "https://pokeapi.co/api/v2/pokemon/?limit=30",
      );

      const data = await response.json();

      const pokemonWithImage = await Promise.all(
        data?.results.map(async (pokemon: any) => {
          const res = await fetch(pokemon?.url);
          const details = await res.json();

          return {
            name: pokemon.name,
            image: details.sprites.front_default,
            types: details.types,
          };
        }),
      );
      setState((prev) => ({
        ...prev,
        pokemonList: pokemonWithImage,
        loading: false,
        error: null,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occured",
        loading: false,
      }));
      console.log(error);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, []);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#F8F6F0",
      }}
    >
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={{ fontSize: 32, fontWeight: "900" }}>Pokedex</Text>
        <Text style={{ fontWeight: "300" }}>
          Search for a Pokemon by name and get it right away.
        </Text>

        <View
          style={{
            width: "100%",
            backgroundColor: "#ecdedeff",
            height: 48,
            borderRadius: 10,
            marginTop: 10,
            paddingHorizontal: 10,
            flexDirection: "row",
            marginBottom: 10,
            alignItems: "center",
          }}
        >
          <Feather name="search" size={20} color="black" />
          <TextInput
            value={state.searchValue}
            onChangeText={(text: string) =>
              setState((prev) => ({
                ...prev,
                searchValue: text,
              }))
            }
            placeholder="Enter search term"
            placeholderTextColor={"grey"}
            keyboardType="default"
            style={{
              flex: 1,
              fontSize: 16,
              marginHorizontal: 10,
              fontWeight: "400",
              marginRight: 8,
            }}
          />
          {state.searchValue.length > 0 && (
            <Pressable
              onPress={() =>
                setState((prev) => ({
                  ...prev,
                  searchValue: "",
                }))
              }
            >
              <MaterialIcons name="clear" size={24} color="black" />
            </Pressable>
          )}
        </View>
      </View>

      {state.loading && (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
          }}
        >
          <ActivityIndicator size={"large"} color={"black"} />
        </View>
      )}

      {!state.loading && !state.error && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            gap: dimension.width * 0.05,
            padding: 16,
            paddingTop: 0,
            marginVertical: 10,
            flexDirection: "row",
            flexWrap: "wrap",
            width: "100%",
            paddingBottom: Platform.OS === "android" ? insets.bottom : 0,
          }}
        >
          {displayedList.map((item, index) => (
            <Link
              href={{
                //@ts-ignore
                pathname: "/details",
                params: {
                  name: item.name,
                  type: item.types[0].type.name,
                  image: item.image,
                },
              }}
              key={index}
              style={{
                alignItems: "center",
                width: "47%",
                borderRadius: 16,
                backgroundColor: colorsByType[item?.types[0].type.name] + 50,
                alignContent: "center",
                justifyContent: "center",
                paddingVertical: 15,
              }}
            >
              <View>
                <Text
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: 24,
                    textTransform: "capitalize",
                  }}
                >
                  {item?.name}
                </Text>
                <Image
                  source={{ uri: item.image }}
                  style={{
                    width: 150,
                    height: 150,
                  }}
                />
              </View>
            </Link>
          ))}
        </ScrollView>
      )}

      {state.error && !state.loading && (
        <View
          style={{
            flex: 1,
            width: "100%",
            alignItems: "center",
            alignSelf: "center",
          }}
        >
          <AntDesign name="exclamation-circle" size={24} color="black" />
          <Text style={{ width: "100%", textAlign: "center" }}>
            {state.error}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
