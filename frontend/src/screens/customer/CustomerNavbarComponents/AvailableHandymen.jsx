import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  ScrollView,
  Modal,
  Pressable,
  Alert,
  ActivityIndicator,
  Dimensions,
  TextInput,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useRoute } from "@react-navigation/native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from "../../../config/apiconfig";
import axios from 'axios';

const { width } = Dimensions.get("window");

export default function AvailableHandymen({ navigation }) {
  const route = useRoute();
  const { handymen = [], apiResponse = {}, IsUrgent={}, searchCriteria = {}, favoriteHandymen={} } = route.params || {};

  // Get isUrgent from searchCriteria
  const isUrgent = apiResponse?.IsUrgent || false;
  //const isOutOfRegular= apiResponse?.Handymen.isRegularNot || false;

  // State
  const [activeFilter, setActiveFilter] = useState("Favorites");
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [selectedHandymanSlots, setSelectedHandymanSlots] = useState([]);
  const [selectedHandymanName, setSelectedHandymanName] = useState("");
  const [loadingRequestId, setLoadingRequestId] = useState(null);
  const[isOutOfRegular,setIsOutOfRegular]=useState(false);
  
  // State for offered prices per handyman
  const [offeredPrices, setOfferedPrices] = useState({});
  const [priceToSend, setPriceToSend] = useState({});

  // Transform API data to match UI expectations
  const transformedHandymen = useMemo(() => {
    console.log("Handyman List from Search Screen",handymen);
    return handymen.map(h => ({
      baseTotalPrice:h.baseTotalPrice,
      id: h.handymanId,
      handymanId: h.handymanId,
      userId: h.userId,
      isRegularNot:h.isRegularNot,
      name: h.name,
      avatar: h.image ? `data:${h.imageContentType};base64,${h.image}` : null,
      rating: h.rating || 0,
      experienceYears: h.experienceYears || 0,
      distanceKm: h.distance || 0,
      radius: h.radius || 0,
      isFavorite: h.isFavorite || false,
      totalDaysRequired: h.totalDaysRequired || 0,
      services: (h.subservices || []).map(s => ({
        id: s.sub_service_id,
        name: s.sub_service_name,
        orignalPrice: s.orignalPrice,
        urgentPrice:s.urgentPrice,
        finalPrice: s.finalPrice
        
      })),
      slots: (h.scheduledDates || []).map(sd => ({
        date: sd.date,
        dayId: sd.day_id,
        slotId: sd.slotId,
        time: sd.Time || '',
        start: sd.Time ? sd.Time.split(' - ')[0] : '',
        end: sd.Time ? sd.Time.split(' - ')[1] : ''
      }))
    }));
  }, [handymen]);

  // Filtered and sorted list
  const filteredList = useMemo(() => {
    let list = [...transformedHandymen];

    switch (activeFilter) {
      case "Favorites":
        list.sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
        break;
      case "Rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "NearMe":
        list.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "Experience":
        list.sort((a, b) => b.experienceYears - a.experienceYears);
        break;
      
      case "Days":
        list.sort((a, b) => a.totalDaysRequired - b.totalDaysRequired);
        break;
      case "All":
      default:
        break;
    }
    return list;
  }, [transformedHandymen, activeFilter]);
console.log("Filtered List",filteredList);


  // Handler for updating offered price
  const updateOfferedPrice = (handymanId, serviceId, value) => {
    setOfferedPrices(prev => ({
      ...prev,
      [handymanId]: {
        ...prev[handymanId],
        [serviceId]: value
      }
    }));
  };

  // Validate offered price against limits
  // const validateOfferedPrice = (originalPrice, offeredPrice) => {
  //   const lowerLimit = originalPrice * 0.75; // 25% less
  //   const upperLimit = originalPrice;
    
  //   return offeredPrice >= lowerLimit && offeredPrice <= upperLimit;
  // };

  // Handlers
  function onPressViewSchedule(handyman) {
    setSelectedHandymanSlots(handyman.slots || []);
    setSelectedHandymanName(handyman.name);
    setScheduleModalVisible(true);
  }

  async function onSendRequest(handyman) {
    // Validate offered prices if not urgent (only validate prices that are provided)
    // if (!isUrgent) {
    //   const handymanPrices = offeredPrices[handyman.handymanId] || {};
      
    //   for (const service of handyman.services) {
    //     const offeredPriceStr = handymanPrices[service.id];
        
    //     // Only validate if customer provided a price
    //     if (offeredPriceStr && offeredPriceStr.trim() !== '') {
    //       const offeredPrice = parseFloat(offeredPriceStr);
          
    //       if (isNaN(offeredPrice)) {
    //         Alert.alert(
    //           "Invalid Price",
    //           `Please enter a valid number for ${service.name}`,
    //           [{ text: "OK" }]
    //         );
    //         return;
    //       }

    //       if (!validateOfferedPrice(service.pricePerHour, offeredPrice)) {
    //         const lowerLimit = (service.pricePerHour * 0.75);
    //         Alert.alert(
    //           "Invalid Price",
    //           `Your offered price for ${service.name} must be between Rs ${lowerLimit} and Rs ${service.pricePerHour}`,
    //           [{ text: "OK" }]
    //         );
    //         return;
    //       }
    //     }
    //   }
    // }

    Alert.alert(
      "Send Request",
      `Send service request to ${handyman.name}?\n\nDays required: ${handyman.totalDaysRequired}}`,
      // ${isUrgent ? '\n\n⚡ Urgent Request (2x Rate)' : ''
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: async () => {
            setLoadingRequestId(handyman.id);
            
            try {
              let customerId = searchCriteria.customerId;
              
              if (!customerId) {
                customerId = await AsyncStorage.getItem('customerId');
              }
              
              if (!customerId) {
                setLoadingRequestId(null);
                Alert.alert(
                  "Error",
                  "Customer ID not found. Please login again.",
                  [{ text: "OK" }]
                );
                return;
              }

              const locationLat = searchCriteria.latitude || 0;
              const locationLong = searchCriteria.longitude || 0;

              if (!locationLat || !locationLong) {
                setLoadingRequestId(null);
                Alert.alert(
                  "Error",
                  "Location information is missing. Please try searching again.",
                  [{ text: "OK" }]
                );
                return;
              }

              // Build subservices with offered prices
              const handymanPrices = offeredPrices[handyman.handymanId] || {};
              const subservices = handyman.services.map(s => {
                const offeredPriceStr = handymanPrices[s.id];
                let finalOfferedPrice = null;

                // Only include OfferedPrice if customer provided one AND it's not urgent
                // if (!isUrgent && offeredPriceStr && offeredPriceStr.trim() !== '') {
                //   const parsedPrice = parseFloat(offeredPriceStr);
                //   if (!isNaN(parsedPrice)) {
                //     finalOfferedPrice = parsedPrice;
                //   }
                // }

                return {
                  sub_id: s.id,
                  price: s.pricePerHour, // Always send original price
                  //OfferedPrice:  // null if not provided or if urgent
                };
              });

              const payload = {
                c_id: customerId,
                h_id: handyman.handymanId,
                locationlat: parseFloat(locationLat),
                locationlong: parseFloat(locationLong),
                schedule_dates: handyman.slots.map(slot => ({
                  service_date: slot.date,
                  day_id: slot.dayId,
                  slot_id: slot.slotId
                })),
                subservices: subservices,
                total_hours: parseFloat(searchCriteria.totalHours) || 0,
                // is_urgent: isUrgent
              };

              console.log('Sending request payload:', JSON.stringify(payload, null, 2));

              const response = await axios.post(
                `${BASE_URL}/RequestApi/SendServiceRequest`,
                payload,
                {
                  headers: {
                    'Content-Type': 'application/json',
                  }
                }
              );

              console.log('API Response:', response.data);

              setLoadingRequestId(null);

              if (response.data.Success) {
                Alert.alert(
                  "Request Sent Successfully",
                  `Your request has been sent to ${handyman.name}.\n\nRequest ID: ${response.data.RequestId}\nStatus: ${response.data.Status}\n\nThey will contact you soon.`,
                  [
                    { 
                      text: "OK",
                      onPress: () => {
                        navigation?.goBack?.();
                      }
                    }
                  ]
                );
              } else {
                Alert.alert(
                  "Request Failed",
                  response.data.Message || "Failed to send request. Please try again.",
                  [{ text: "OK" }]
                );
              }
            } catch (error) {
              setLoadingRequestId(null);
              console.error("Send request error:", error);
              console.error("Error response:", error.response?.data);
              
              Alert.alert(
                "Error",
                error.response?.data?.Message || error.message || "Failed to send request. Please try again.",
                [{ text: "OK" }]
              );
            }
          }
        }
      ]
    );
  }
  
  // UI Components
  const FilterChip = ({ label, active, onPress }) => (
    <TouchableOpacity
      style={[styles.filterChip, active && styles.filterChipActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const ServiceBadge = ({ name, serviceId, handymanId, originalPrice, isFavorite,finalPrice,isRegular }) => {
    const handymanPrices = offeredPrices[handymanId] || {};
    const offeredPrice = handymanPrices[serviceId] || '';
    const lowerLimit = (originalPrice * 0.75);
    // let favServicePrice=0;
    // if(isFavorite){
    //   favServicePrice=price+200;
    // }
    return (
      <View style={styles.serviceBadge}>
        {
        <View style={styles.serviceBadgeHeader}>
          <Text style={styles.serviceBadgeText}>{name}</Text>
          {isFavorite ? <View style={styles.priceBadge}>
            {
            <Text style={styles.priceBadgeText}>Orignal Price: {originalPrice} and favorite Boost :{finalPrice}</Text>
            }
          </View>:
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>Orignal Price: {originalPrice} and Total Price  :{finalPrice}</Text>
          </View>
 }

  <View>
{isRegular && <Text>Out Of Regular</Text>}
  </View>
          
          
        </View>
        
        /* <View style={styles.serviceBadgeHeader}>
          <Text style={styles.serviceBadgeText}>{name}</Text>
          {isFavorite ? <View style={styles.priceBadge}>
            {isFavorite && 
            <Text style={styles.priceBadgeText}>{price}</Text>
            }
          </View>:
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>{price}</Text>
          </View>
          
          }
        </View>
        
        {!isUrgent && (
          <TouchableOpacity 
            activeOpacity={1}
            onPress={() => {}}
            style={styles.priceInputContainer}
          >
            <Text style={styles.offerLabel}>Your Offer:</Text>
            <TextInput
              style={styles.priceInput}
              keyboardType="decimal-pad"
              placeholder={`Optional: ${lowerLimit}-${originalPrice}`}
              placeholderTextColor="#94A3B8"
              value={offeredPrice}
              onChangeText={(value) => updateOfferedPrice(handymanId, serviceId, value)}
              returnKeyType="done"
              blurOnSubmit={false}
            />
            <Text style={styles.rsSymbol}>Rs</Text>
          </TouchableOpacity>
        )}
        
        {!isUrgent && (
          <Text style={styles.limitHint}>
            Leave empty to accept Rs {originalPrice}
          </Text>
        )} */}
      </View>
    );
  };

  const HandymanCard = ({ item }) => {
    return (
      <View style={styles.card}>
        {isUrgent && (
          <View style={styles.urgentBanner}>
            <MaterialCommunityIcons name="lightning-bolt" size={16} color="#fff" />
            <Text style={styles.urgentText}>URGENT REQUEST - 2x RATE</Text>
          </View>
        )}
        
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            {item.avatar ? (
              <Image source={{ uri: item.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <MaterialCommunityIcons name="account" size={36} color="#607d8b" />
              </View>
            )}
          </View>

          <View style={styles.cardTitle}>
            <Text style={styles.handymanName}>{item.name}</Text>
            <View style={styles.metaRow}>
              <View style={styles.ratingWrap}>
                <MaterialCommunityIcons name="star" size={16} color="#f5c518" />
                <Text style={styles.ratingText}>{item.rating}</Text>
              </View>
              <Text style={styles.expText}> • {item.experienceYears} yrs</Text>
            </View>
          </View>

          <View style={styles.rightMeta}>
            {item.isFavorite && (
              <View style={styles.favoritePill}>
                <MaterialCommunityIcons name="heart" size={14} color="#d32f2f" />
              </View>
            )}
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="map-marker-distance" size={16} color="#64748B" />
              <Text style={styles.infoText}>{item.distanceKm} km away</Text>
            </View>
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="calendar-clock" size={16} color="#64748B" />
              <Text style={styles.infoText}>{item.totalDaysRequired} days needed</Text>
            </View>
            {/* <View style={styles.infoItem}>
              <MaterialCommunityIcons name="calendar-clock" size={16} color="#64748B" />
              <Text style={styles.infoText}>Out={item.isRegularNot|| isOutOfRegular}</Text>
            </View> */}
          </View>

          <View style={{ height: 12 }} />

          {/* Services with price input */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            nestedScrollEnabled={true}
          >
            {item.services.map((s, idx) => (
              <View key={idx} style={{ marginRight: 12 }}>
                
                <ServiceBadge 
                  name={s.name} 
                  price={s.price}
                  serviceId={s.id}
                  handymanId={item.handymanId}
                  originalPrice={s.orignalPrice}
                  
                  isFavorite={item.isFavorite}
                  baseTotalPrice={item.baseTotalPrice}
                  // urgentPrice={item.urgentPrice}
                  finalPrice={item.baseTotalPrice}
                  isRegular={item.isRegularNot}

                />
              </View>
            ))}
          </ScrollView>

          <View style={{ height: 12 }} />

          <View style={styles.slotRow}>
            <View style={styles.slotInfo}>
              <MaterialCommunityIcons name="calendar" size={18} color="#4caf50" />
              <Text style={styles.slotText}>
                {item.slots && item.slots.length > 0
                  ? `${item.slots[0].date} • ${item.slots[0].time}`
                  : "No slots"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.viewScheduleButton}
              onPress={() => onPressViewSchedule(item)}
            >
              <Text style={styles.viewScheduleText}>View schedule</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 12 }} />

          <TouchableOpacity
            style={[styles.sendRequestBtn, isUrgent && styles.sendRequestBtnUrgent]}
            onPress={() => onSendRequest(item)}
            activeOpacity={0.85}
            disabled={loadingRequestId === item.id}
          >
            {loadingRequestId === item.id ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <MaterialCommunityIcons 
                  name={isUrgent ? "lightning-bolt" : "send"} 
                  size={18} 
                  color="#fff" 
                />
                <Text style={styles.sendRequestText}>
                  {isUrgent ? 'Send Urgent Request' : 'Send Request'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Empty state
  if (!handymen || handymen.length === 0) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Available Handymen</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="account-search" size={80} color="#94A3B8" />
          <Text style={styles.emptyTitle}>No Handymen Found</Text>
          <Text style={styles.emptyText}>
            No handymen are available for your selected criteria.
            Try adjusting your search filters.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.emptyButtonText}>Back to Search</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Available Handymen</Text>
        <View style={{ width: 24 }} />
      </View>

      {isUrgent && (
        <View style={styles.urgentTopBanner}>
          <MaterialCommunityIcons name="alert-circle" size={20} color="#DC2626" />
          <Text style={styles.urgentTopText}>
            Urgent mode active - Standard rates will be doubled
          </Text>
        </View>
      )}

      <View style={styles.topControls}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <FilterChip
            label="All"
            active={activeFilter === "All"}
            onPress={() => setActiveFilter("All")}
          />
          <FilterChip
            label="Rating"
            active={activeFilter === "Rating"}
            onPress={() => setActiveFilter("Rating")}
          />
          <FilterChip
            label="Near Me"
            active={activeFilter === "NearMe"}
            onPress={() => setActiveFilter("NearMe")}
          />
          <FilterChip
            label="Experience"
            active={activeFilter === "Experience"}
            onPress={() => setActiveFilter("Experience")}
          />
          <FilterChip
            label="Days"
            active={activeFilter === "Days"}
            onPress={() => setActiveFilter("Days")}
          />
          {transformedHandymen.some(h => h.isFavorite) && (
            <FilterChip
              label="Favorites"
              active={activeFilter === "Favorites"}
              onPress={() => setActiveFilter("Favorites")}
            />
          )}
        </ScrollView>
      </View>

      <View style={styles.countBar}>
        <Text style={styles.countText}>
          {filteredList.length} handyman{filteredList.length !== 1 ? "s" : ""} found
        </Text>
        {apiResponse.TotalHours && (
          <Text style={styles.countSubtext}>
            • {apiResponse.TotalHours}h total • Starting {apiResponse.StartDate}
          </Text>
        )}
      </View>

      <View style={styles.listWrap}>
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <HandymanCard item={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </View>

      {/* Schedule Modal */}
      <Modal
        visible={scheduleModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setScheduleModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setScheduleModalVisible(false)}
        />
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>Full Schedule - {selectedHandymanName}</Text>

          {selectedHandymanSlots && selectedHandymanSlots.length > 0 ? (
            <ScrollView style={{ marginTop: 12, maxHeight: 400 }}>
              {selectedHandymanSlots.map((slot, idx) => (
                <View key={idx} style={styles.modalSlotRow}>
                  <View style={{ flex: 1 }}>
                    {/* -------------------------------------------------------------- */}
                    <Text style={styles.modalSlotDate}>{slot.date}</Text>
                    <Text style={styles.modalSlotTime}>{slot.time}</Text>
                  </View>
                  <View style={styles.slotBadge}>
                    <MaterialCommunityIcons name="check-circle" size={16} color="#4caf50" />
                    <Text style={styles.slotBadgeText}>Available</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={{ padding: 16 }}>
              <Text style={{ color: "#777" }}>No available slots.</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.modalCloseBtn}
            onPress={() => setScheduleModalVisible(false)}
          >
            <Text style={styles.modalCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#eef6fb",
  },
  header: {
    backgroundColor: "#4ECAEF",
    paddingHorizontal: 14,
    paddingTop: 24,
    paddingBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  urgentTopBanner: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  urgentTopText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  topControls: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  filterChip: {
    backgroundColor: "#fff",
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(60,80,100,0.08)",
  },
  filterChipActive: {
    backgroundColor: "#4ECAEF",
    borderColor: "transparent",
  },
  filterChipText: {
    color: "#374151",
    fontSize: 13,
    fontWeight: "600",
  },
  filterChipTextActive: {
    color: "#fff",
  },
  countBar: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  countText: {
    color: "#334155",
    fontWeight: "700",
    fontSize: 15,
  },
  countSubtext: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 2,
  },
  listWrap: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(16,24,40,0.04)",
  },
  urgentBanner: {
    backgroundColor: "#DC2626",
    paddingVertical: 8,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  urgentText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#f0f7fa",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatar: {
    width: 60,
    height: 60,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e9f2f9",
  },
  cardTitle: {
    flex: 1,
  },
  handymanName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#102a43",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  ratingWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    marginLeft: 4,
    color: "#374151",
    fontWeight: "700",
    fontSize: 14,
  },
  expText: {
    color: "#62757f",
    fontSize: 13,
  },
  rightMeta: {
    width: 40,
    alignItems: "flex-end",
  },
  favoritePill: {
    backgroundColor: "rgba(211,47,47,0.1)",
    padding: 8,
    borderRadius: 12,
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  infoRow: {
    flexDirection: "row",
    gap: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "500",
  },
  serviceBadge: {
    backgroundColor: "#e8f6ff",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 180,
  },
  serviceBadgeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  serviceBadgeText: {
    fontWeight: "600",
    color: "#0366d6",
    fontSize: 13,
    flex: 1,
  },
  priceBadge: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(3,102,214,0.12)",
  },
  priceBadgeText: {
    color: "#0366d6",
    fontWeight: "700",
    fontSize: 12,
  },
  priceInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  offerLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginRight: 6,
  },
  priceInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: "#1E293B",
    padding: 4,
    minHeight: 28,
  },
  rsSymbol: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  limitHint: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 4,
    fontStyle: "italic",
  },
  slotRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  slotInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  slotText: {
    marginLeft: 8,
    color: "#2e7d32",
    fontWeight: "600",
    fontSize: 13,
    flex: 1,
  },
  viewScheduleButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(43,157,244,0.2)",
  },
  viewScheduleText: {
    color: "#2a9df4",
    fontWeight: "700",
    fontSize: 12,
  },

  sendRequestBtn: {
    marginTop: 8,
    backgroundColor: "#f6a623",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  sendRequestBtnUrgent: {
    backgroundColor: "#DC2626",
  },
  sendRequestText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 16,
  },emptyText: {
fontSize: 15,
color: "#64748B",
textAlign: "center",
marginTop: 8,
lineHeight: 22,
},
emptyButton: {
marginTop: 24,
backgroundColor: "#4ECAEF",
paddingHorizontal: 24,
paddingVertical: 12,
borderRadius: 12,
},
emptyButtonText: {
color: "#fff",
fontWeight: "700",
fontSize: 15,
},
// Modal
modalOverlay: {
flex: 1,
backgroundColor: "rgba(0,0,0,0.4)",
},
modalContent: {
backgroundColor: "#fff",
borderTopLeftRadius: 20,
borderTopRightRadius: 20,
padding: 20,
maxHeight: "60%",
paddingBottom: 30,
},
modalHandle: {
width: 40,
height: 5,
backgroundColor: "#e6eef8",
borderRadius: 3,
alignSelf: "center",
marginBottom: 12,
},
modalTitle: {
fontSize: 18,
fontWeight: "800",
color: "#102a43",
},
modalSlotRow: {
flexDirection: "row",
justifyContent: "space-between",
alignItems: "center",
paddingVertical: 14,
borderBottomWidth: 1,
borderBottomColor: "#f1f5f9",
},
modalSlotDate: {
fontWeight: "700",
color: "#0f172a",
fontSize: 15,
},
modalSlotTime: {
color: "#475569",
marginTop: 4,
fontSize: 13,
},
slotBadge: {
flexDirection: "row",
alignItems: "center",
backgroundColor: "#f0fdf4",
paddingHorizontal: 10,
paddingVertical: 6,
borderRadius: 8,
gap: 4,
},
slotBadgeText: {
color: "#16a34a",
fontWeight: "600",
fontSize: 12,
},
modalCloseBtn: {
marginTop: 16,
alignSelf: "center",
paddingHorizontal: 20,
paddingVertical: 12,
backgroundColor: "#f1f5f9",
borderRadius: 10,
},
modalCloseText: {
color: "#334155",
fontWeight: "700",
fontSize: 15,
},
});