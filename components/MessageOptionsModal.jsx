// components/MessageOptionsModal.js
import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const MessageOptionsModal = ({ visible, onClose, onDelete, onTranslate }) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableOpacity style={styles.overlay} onPress={onClose} activeOpacity={1}>
        <View style={styles.container}>
          <TouchableOpacity onPress={onTranslate}>
            <Text style={styles.option}>Translate</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete}>
            <Text style={styles.option}>Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.option, { color: 'red' }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000077',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopRightRadius: 15,
    borderTopLeftRadius: 15,
  },
  option: {
    fontSize: 18,
    paddingVertical: 12,
  },
});

export default MessageOptionsModal;