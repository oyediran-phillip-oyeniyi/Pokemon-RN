import { colorsByType } from "@/utils";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Platform, Text, View } from "react-native";

const Details = () => {
  const [state, setState] = useState({
    about: "" as string,
    loading: false as boolean,
    error: null as null | string,
  });
  const params = useLocalSearchParams();

  const getAbout = async () => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
      }));
      const result = await fetch(
        `https://pokeapi.co/api/v2/pokemon-species/${params.name}`,
      );
      const data = await result.json();

      setState((prev) => ({
        ...prev,
        loading: false,
        error: null,
        about: data.flavor_text_entries[0].flavor_text,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : "An unexpected error",
        loading: false,
      }));
    }
  };

  useEffect(() => {
    getAbout();
  }, []);

  return (
    <View
      style={{
        padding: 20,
        height: 250,
      }}
    >
      {Platform.OS === "android" && (
        <View
          style={{
            width: 50,
            height: 3,
            borderRadius: 8,
            backgroundColor: "grey",
            alignSelf: "center",
            marginBottom: 6,
          }}
        ></View>
      )}
      {!state.loading && !state.error && (
        <>
          <Text
            style={{
              alignSelf: "center",
              textTransform: "capitalize",
              fontSize: 18,
              marginBottom: 5,
              width: "100%",
              textAlign: "center",
            }}
          >
            {params.name}
          </Text>
          <View
            style={{
              backgroundColor:
                colorsByType[
                  Array.isArray(params.type)
                    ? params.type[0]
                    : (params.type ?? "normal")
                ] + "50",
              width: "50%",
              marginBottom: 10,
              borderRadius: 10,
              flexDirection: "row",
            }}
          >
            <Image
              //@ts-ignore
              source={{ uri: params?.image }}
              width={150}
              height={150}
              style={{
                marginRight: 28,
              }}
            />
            <View
              style={{ width: "100%", alignSelf: "center", paddingRight: 5 }}
            >
              <Text
                style={{ fontWeight: "500", fontSize: 16, marginBottom: 10 }}
              >
                About
              </Text>
              <Text style={{ fontWeight: "300", fontSize: 14 }}>
                {state.about}
              </Text>
            </View>
          </View>
        </>
      )}
      <>
        {
          <View
            style={{
              flex: 1,
              justifyContent: "center",
            }}
          >
            {state.loading && (
              <ActivityIndicator size={"large"} color={"black"} />
            )}
          </View>
        }
      </>

      <>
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
      </>
    </View>
  );
};

export default Details;
